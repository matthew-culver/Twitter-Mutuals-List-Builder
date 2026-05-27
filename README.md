# Twitter-Mutuals-List-Builder
Script which can be pasted into the dev console on a browser to scroll through your followers list and build a list of followers which you also follow.
This script does not work on an account that isn't your own.

## How To Use:
1. On your browser of choice (a browser which has a javascript dev console), log into your Twitter account and open your followers list
2. Go through find_mutuals.js and change any line which says <your-username> to have your actual Twitter username
3. Change the values for STEP and PAUSE to your liking, STEP is the amount of pixels per tick, and PAUSE is the amount of time between ticks for Twitter to render
4. Open the dev console (typically f12) and paste the entire script from find_mutuals.js into the console, press enter and the script should run
5. Do not interact with your computer while the script runs, when it's finished it will automatically download a mutuals.txt file with all your mutuals usernames and Twitter tags