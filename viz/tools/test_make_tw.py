import runpy
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, patch


class MakeTwTest(unittest.TestCase):
    def test_failed_embedding_preserves_previous_copy(self):
        converter = Mock()
        converter.OpenCC.return_value.convert.side_effect = lambda text: text
        with patch.dict(sys.modules, opencc=converter):
            main = runpy.run_path(str(Path(__file__).with_name('make-tw.py')))['main']
        with tempfile.TemporaryDirectory() as folder:
            src = Path(folder, 'film.html')
            out = Path(folder, 'film-tw.html')
            src.write_text('<html lang="zh-CN">')
            out.write_text('previous')
            with patch('subprocess.run', side_effect=subprocess.CalledProcessError(1, 'embed-font.py')):
                with self.assertRaises(subprocess.CalledProcessError):
                    main(src)
            self.assertEqual(out.read_text(), 'previous')
