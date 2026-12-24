#!/bin/sh
# make.sh <1|2|3> [out.mp4]: makes one of the promo videos (1080x1920, 60 pictures a second, for Shorts and Reels) from nothing:
# films its scenes in the real game, picture by picture and with the real sound, paints the words, writes the music and cuts it together.
#   1  how to get out   a quick trailer, one storey after another
#   2  too loud         hold the trigger and the whole house comes
#   3  which door       three locked doors, one axe
# They end with "play free in your browser" and name no portal: none had taken the game yet when they were made.
# PRE=12 sh make.sh 1   a rough version in a few minutes: every 12th picture, half as large
# Needs node with playwright and its chromium, ffmpeg, python3 with numpy and pillow, and up to 8 GB of room for the clips.
# Nothing in here belongs to the game: its build does not look into this folder.
set -e
cd "$(dirname "$0")"; export NODE_PATH="${NODE_PATH:-$(npm root -g)}"; n=$1
sed 's/<script[^>]*poki-sdk[^>]*><\/script>//' ../index.html > game.html
node rec.js v$n.js all 3
node cap.js txt$n.js
[ "$n" = 1 ] || node cap.js txt1.js logo,free
if [ "$n" = 3 ]; then [ -f clip/u4.json ] || node rec.js v2.js u1,u2,u3,u4 3; python3 tint3.py; fi  # the neighbours upstairs and downstairs are the ones of video 2
node mus$n.js
python3 v$n.py "${2:-video$n.mp4}" mus$n.wav
