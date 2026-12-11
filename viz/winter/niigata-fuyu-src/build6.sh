D=/tmp/claude-0/s/959452175592/scratchpad/v6
cat $D/head6.js $D/kept.js $D/tail6.js > $D/scene.js
cat /home/user/niigata-mini-animations/viz/common/series.js $D/lib.js $D/scene.js > $D/chk.js && node --check $D/chk.js && bash $D/build.sh
