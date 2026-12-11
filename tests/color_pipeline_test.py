import pathlib,sys,unittest
sys.path.insert(0,str(pathlib.Path(__file__).parents[1]/'tools'))
from color_pipeline import colour_filter
class ColourTests(unittest.TestCase):
 def test_sdr_remains_unchanged(self):
  self.assertEqual(colour_filter({'color_transfer':'bt709'},',unsharp=5:5:.35'),',unsharp=5:5:.35')
 def test_hdr_is_linearised_before_grade_only_once(self):
  stream={'color_transfer':'arib-std-b67','color_primaries':'bt2020'}
  result=colour_filter(stream,',unsharp=5:5:.35')
  self.assertLess(result.index('zscale=t=linear'),result.index('tonemap='))
  self.assertLess(result.index('tonemap='),result.index('unsharp'))
  self.assertEqual(colour_filter(stream,result),result)
 def test_unknown_hdr_primaries_require_inspection(self):
  with self.assertRaises(ValueError):colour_filter({'color_transfer':'smpte2084'})
if __name__=='__main__':unittest.main()
