import importlib.util, pathlib, unittest
spec=importlib.util.spec_from_file_location('media_library',pathlib.Path(__file__).parents[1]/'tools/media_library.py')
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class MediaTests(unittest.TestCase):
 def test_context_and_scope_before_decoration(self):
  c={'items':[{'id':'dice','kind':'image','scope':'shared','tags':['risk'],'styles':['object-pop']},{'id':'private','kind':'image','scope':'another-client','tags':['risk']}]}
  self.assertEqual([x['id'] for x in m.suggest_assets(c,'risk','object-pop')],['dice'])
  self.assertEqual(m.suggest_assets(c,'grief','object-pop'),[])
 def test_music_anchor_and_track_length(self):
  analysis={'source':'music.wav','duration':100,'tempo':100,'energy_step':1,'energy':[.4]*100,'rises':[5,20,70],'phrase_candidates':[0,8,16]}
  p=m.plan_music(analysis,'clean-explainer',60,10,['warm'],'none')
  self.assertEqual(p['reelMusic']['trackAt'],10)
  self.assertEqual(p['candidates'][0]['musicAnchor']-p['reelMusic']['trackAt'],10)
  self.assertTrue(p['reviewRequired'])
  self.assertIsNone(m.plan_music(analysis,'clean-explainer',120)['reelMusic'])
  with self.assertRaises(ValueError):m.plan_music(analysis,'clean-explainer',60,70)
if __name__=='__main__':unittest.main()
