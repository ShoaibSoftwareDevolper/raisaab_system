"""Pipeline regressions: frame clock and failed-QA delivery protection (no rendering)."""
import importlib.util
import json
import pathlib
import tempfile
import subprocess
import unittest
from unittest.mock import patch

import sys
sys.path.insert(0, str(pathlib.Path(__file__).parents[1] / 'tools'))

spec = importlib.util.spec_from_file_location('videoctl', pathlib.Path(__file__).parents[1] / 'tools/videoctl.py')
v = importlib.util.module_from_spec(spec)
spec.loader.exec_module(v)

class PipelineTests(unittest.TestCase):
    def test_sequential_edl_preserves_picture_and_audio_at_join(self):
        import wave
        import array
        with tempfile.TemporaryDirectory() as tmp:
            src, dst, voice = [str(pathlib.Path(tmp, x)) for x in ('source.mov','edit.mp4','voice.wav')]
            r = v.run(['ffmpeg','-v','error','-y','-f','lavfi','-i',
                "color=black:s=96x128:r=30:d=3,geq=lum='30+N*2':cb=128:cr=128",
                '-f','lavfi','-i','sine=frequency=440:duration=3:sample_rate=48000',
                '-c:v','libx264','-pix_fmt','yuv420p','-c:a','pcm_s16le',src])
            self.assertEqual(r.returncode, 0, r.stderr)
            v.render_edl_segments(src, [{'in':.2,'frames':15},{'in':2,'frames':15}], dst, voice, 96, 128)
            self.assertEqual(v.count_frames(dst), 30)
            with wave.open(voice) as stem:
                self.assertEqual(stem.getnframes(), 48000)
                samples = array.array('h', stem.readframes(48000))
                self.assertGreater(max(abs(x) for x in samples[24240:24720]), 1000)
            def mean_frame(path, t):
                result = subprocess.run(['ffmpeg','-v','error','-threads','1','-ss',str(t),'-i',path,
                    '-frames:v','1','-pix_fmt','gray','-threads','1','-f','rawvideo','-'],capture_output=True,check=True)
                return sum(result.stdout)/len(result.stdout)
            for target, source in ((.2,.4),(.7,2.2)):
                self.assertAlmostEqual(mean_frame(dst,target),mean_frame(src,source),delta=3)

    def test_heavy_jobs_cannot_overlap(self):
        with v.heavy_job('first'):
            with self.assertRaisesRegex(RuntimeError, 'Another videoctl'):
                with v.heavy_job('second'):
                    self.fail('Concurrent heavy job was allowed')
        with v.heavy_job('after-release'):
            pass

    def test_stills_uses_composition_fps(self):
        with tempfile.TemporaryDirectory() as tmp:
            calls = []
            frames = pathlib.Path(tmp, 'frames')
            frames.mkdir()
            def render(entry, pid, start, end, dst, mode):
                calls.append((start, mode))
                if mode == 'probe':
                    return json.dumps({'fps': 24, 'frames': 240})
                pathlib.Path(dst, 'f0030.png').touch()
                return 'done'
            def ffmpeg(cmd):
                pathlib.Path(cmd[-1]).touch()
                return subprocess.CompletedProcess(cmd, 0, '', '')
            with patch.object(v, 'node_render', side_effect=render), patch.object(v, 'run', side_effect=ffmpeg), patch.object(v, 'out'), patch.object(v.tempfile, 'mkdtemp', return_value=str(frames)):
                v.stills([tmp, '1.25', '--project', 'fixture'])
            self.assertEqual(calls, [(0, 'probe'), ('30', 'stills')])
            self.assertTrue(pathlib.Path(tmp, 'preview.jpg').exists())

    def test_failed_sheet_does_not_report_success(self):
        with tempfile.TemporaryDirectory() as tmp:
            frames = pathlib.Path(tmp, 'frames')
            frames.mkdir()
            def render(*args):
                if args[-1] == 'probe':
                    return json.dumps({'fps': 30, 'frames': 240})
                pathlib.Path(args[-2], 'f0030.png').touch()
                return 'done'
            with patch.object(v, 'node_render', side_effect=render), patch.object(v, 'run', return_value=subprocess.CompletedProcess([], 1, '', 'encoder failed')), patch.object(v, 'out') as output, patch.object(v.tempfile, 'mkdtemp', return_value=str(frames)):
                with self.assertRaisesRegex(RuntimeError, 'encoder failed'):
                    v.stills([tmp, '1', '--project', 'fixture'])
                output.assert_not_called()

    def test_failed_qa_does_not_publish_copy_or_prune(self):
        with tempfile.TemporaryDirectory(dir=v.ROOT) as tmp:
            old_cwd = pathlib.Path.cwd()
            try:
                import os
                os.chdir(tmp)
                p = pathlib.Path('data/projects/test')
                p.mkdir(parents=True)
                (p / 'project.json').write_text(json.dumps({'options': {'name': 'test'}}))
                def render(*args):
                    return json.dumps({'frames': 30, 'fps': 30, 'width': 1080, 'height': 1920}) if args[-1] == 'probe' else 'done'
                def output(obj, code=0):
                    raise SystemExit(code)
                with patch.object(v, 'prepare', return_value='test'), patch.object(v, 'node_render', side_effect=render), patch.object(v, 'count_frames', return_value=30), patch.object(v, 'run'), patch.object(v, 'master_audio'), patch.object(v, 'qa_report', return_value={'frames':30, 'pass':False, 'issues':[{'type':'decode_errors'}]}), patch.object(v, 'prune_old') as prune, patch.object(v.shutil, 'copyfile') as copy, patch.object(v, 'out', side_effect=output):
                    with self.assertRaises(SystemExit) as result:
                        v.render(['fixture', '--deliver', 'delivery/final.mp4'])
                    self.assertEqual(result.exception.code, 1)
                    copy.assert_not_called()
                    prune.assert_not_called()
                    self.assertEqual(json.loads((p / 'project.json').read_text())['status'], 'error')
            finally:
                os.chdir(old_cwd)

if __name__ == '__main__':
    unittest.main()
