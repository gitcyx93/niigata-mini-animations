import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen


class EmbedFontTest(unittest.TestCase):
    def test_advertised_range_without_matching_glyph(self):
        # CSS includes B, but the actual font only maps A.
        faces = runpy.run_path(str(Path(__file__).with_name('embed-font.py')))['faces_of']
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / 'files').mkdir()
            (root / 'font.css').write_text('src: url(./files/test.ttf); unicode-range: U+41-42;')
            font = FontBuilder(1000, isTTF=True)
            names = ['.notdef', 'A']
            font.setupGlyphOrder(names)
            font.setupCharacterMap({65: 'A'})
            font.setupGlyf({n: TTGlyphPen(None).glyph() for n in names})
            font.setupHorizontalMetrics({n: (500, 0) for n in names})
            font.setupHorizontalHeader(ascent=800, descent=-200)
            font.setupNameTable({'familyName': 'Test'})
            font.setupOS2()
            font.setupPost()
            font.save(root / 'files/test.ttf')
            with patch.dict(faces.__globals__, package=lambda spec: root), patch('fontTools.ttLib.TTFont.save'):
                self.assertEqual(list(faces('Test', {66}, 'test', 'font.css', '400')), [])
                self.assertEqual(len(list(faces('Test', {65}, 'test', 'font.css', '400'))), 1)
