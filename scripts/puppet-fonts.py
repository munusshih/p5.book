from fontTools.ttLib import TTFont
from pathlib import Path
import sys
out=Path(sys.argv[1])/'fonts'
out.mkdir(exist_ok=True)
for path in Path('../p5-book-flora/test/vanity-fair-version-final-puppet/fonts').glob('*.woff2'):
    font=TTFont(path)
    font.flavor=None
    font.save(out/(path.stem.split('-')[-1]+'.ttf'))
from shutil import copyfile
copyfile(Path('../p5-book-flora/test/vanity-fair-version-final-puppet/Charm-Regular.ttf'),out/'Charm.ttf')
