# Voice clips

WordWaves plays a recorded MP3 for each word, phrase and letter of a language when the files are in `audio/<code>/`.
iPads and iPhones have no system voice for Telugu, Tamil, Malayalam, Kannada or Marathi, so these clips are how those languages talk.
A grown-up's own recording (Grown-ups → Voices → Record) still plays first.

| Language | Folder | Clips needed | Clips when this list was made |
|---|---|---|---|
| Telugu | `audio/te/` | 207 | 207 |
| Tamil | `audio/ta/` | 192 | 192 |
| Malayalam | `audio/ml/` | 206 | 206 |
| Kannada | `audio/kn/` | 206 | 206 |
| Marathi | `audio/mr/` | 205 | 205 |

## How to add clips

1. Make one MP3 per row below. Name it exactly as the **File** column, and say exactly the text in **Say this** (native script).
   The same lists are in `scripts/audio-lists/<code>.tsv` (tab-separated) for scripts.
2. Put the files in the folder, for example `audio/ta/hello.mp3`.
3. Run `node scripts/make-sw.mjs`. This updates `data/clips.js`, which tells the app the language now has clips, and the offline file list.
   **Without this step the app does not use the new clips.**
4. Run `npm test`. It checks that `data/clips.js` is up to date and that every file name matches a word, phrase or letter.

**Format:** MP3, mono, 22.05 or 44.1 kHz, 48 to 96 kbps, with the silence trimmed from the start and end.
Use a calm, clear voice at a slightly slow pace; the snail button slows clips down further.
Letters are single sounds. Say the letter on its own (for example அ, க), not a word that starts with it.

A language can have some clips and not others: a missing clip is simply silent, so add the whole set.

## Telugu (తెలుగు): 207 clips

Telugu already has all its clips. Its list is in `scripts/audio-lists/te.tsv` in case they are made again.

## Tamil (தமிழ்): 192 clips

| File | Say this | Sounds like | English |
|---|---|---|---|
| `hello.mp3` | வணக்கம் | vanakkam | hello |
| `goodbye.mp3` | போய் வருகிறேன் | poi varugiren | goodbye |
| `thanks.mp3` | நன்றி | nandri | thank you |
| `please.mp3` | தயவுசெய்து | thayavuseithu | please |
| `yes.mp3` | ஆம் | aam | yes |
| `no.mp3` | இல்லை | illai | no |
| `sorry.mp3` | மன்னிக்கவும் | mannikkavum | sorry |
| `friend.mp3` | நண்பன் | nanban | friend |
| `good_morning.mp3` | காலை வணக்கம் | kaalai vanakkam | good morning |
| `good_night.mp3` | இனிய இரவு | iniya iravu | good night |
| `how_are_you.mp3` | நீங்கள் எப்படி இருக்கிறீர்கள்? | neengal eppadi irukkireergal? | How are you? |
| `i_am_fine.mp3` | நான் நன்றாக இருக்கிறேன். | naan nandraaga irukkiren. | I am fine. |
| `whats_your_name.mp3` | உங்கள் பெயர் என்ன? | ungal peyar enna? | What is your name? |
| `my_name.mp3` | என் பெயர் லியோ. | en peyar Leo. | My name is Leo. |
| `mother.mp3` | அம்மா | ammaa | mother |
| `father.mp3` | அப்பா | appaa | father |
| `brother.mp3` | அண்ணன் | annan | brother |
| `sister.mp3` | அக்கா | akkaa | sister |
| `grandmother.mp3` | பாட்டி | paatti | grandmother |
| `grandfather.mp3` | தாத்தா | thaathaa | grandfather |
| `baby.mp3` | பாப்பா | paappaa | baby |
| `family.mp3` | குடும்பம் | kudumbam | family |
| `this_is_mother.mp3` | இவர் என் அம்மா. | ivar en ammaa. | This is my mother. |
| `love_family.mp3` | நான் என் குடும்பத்தை நேசிக்கிறேன். | naan en kudumbaththai nesikkiren. | I love my family. |
| `have_brother.mp3` | எனக்கு ஒரு அண்ணன் இருக்கிறான். | enakku oru annan irukkiraan. | I have a brother. |
| `one.mp3` | ஒன்று | ondru | one |
| `two.mp3` | இரண்டு | irandu | two |
| `three.mp3` | மூன்று | moondru | three |
| `four.mp3` | நான்கு | naangu | four |
| `five.mp3` | ஐந்து | aindhu | five |
| `six.mp3` | ஆறு | aaru | six |
| `seven.mp3` | ஏழு | ezhu | seven |
| `eight.mp3` | எட்டு | ettu | eight |
| `nine.mp3` | ஒன்பது | onbadhu | nine |
| `ten.mp3` | பத்து | paththu | ten |
| `age.mp3` | எனக்கு ஒன்பது வயது. | enakku onbadhu vayadhu. | I am nine years old. |
| `three_friends.mp3` | எனக்கு மூன்று நண்பர்கள் இருக்கிறார்கள். | enakku moondru nanbargal irukkiraargal. | I have three friends. |
| `red.mp3` | சிவப்பு | sivappu | red |
| `blue.mp3` | நீலம் | neelam | blue |
| `green.mp3` | பச்சை | pachchai | green |
| `yellow.mp3` | மஞ்சள் | manjal | yellow |
| `black.mp3` | கருப்பு | karuppu | black |
| `white.mp3` | வெள்ளை | vellai | white |
| `orange.mp3` | ஆரஞ்சு | aaranju | orange |
| `pink.mp3` | இளஞ்சிவப்பு | ilanjivappu | pink |
| `purple.mp3` | ஊதா | oodhaa | purple |
| `brown.mp3` | பழுப்பு | pazhuppu | brown |
| `sky_blue.mp3` | வானம் நீலமாக இருக்கிறது. | vaanam neelamaaga irukkiradhu. | The sky is blue. |
| `like_green.mp3` | எனக்கு பச்சை நிறம் பிடிக்கும். | enakku pachchai niram pidikkum. | I like green. |
| `apple_red.mp3` | ஆப்பிள் சிவப்பாக இருக்கிறது. | aappil sivappaaga irukkiradhu. | The apple is red. |
| `dog.mp3` | நாய் | naai | dog |
| `cat.mp3` | பூனை | poonai | cat |
| `dolphin.mp3` | டால்பின் | daalpin | dolphin |
| `fish.mp3` | மீன் | meen | fish |
| `bird.mp3` | பறவை | paravai | bird |
| `elephant.mp3` | யானை | yaanai | elephant |
| `lion.mp3` | சிங்கம் | singam | lion |
| `monkey.mp3` | குரங்கு | kurangu | monkey |
| `cow.mp3` | பசு | pasu | cow |
| `turtle.mp3` | ஆமை | aamai | turtle |
| `like_dolphins.mp3` | எனக்கு டால்பின்கள் பிடிக்கும். | enakku daalpingal pidikkum. | I like dolphins. |
| `cat_milk.mp3` | பூனை பால் குடிக்கிறது. | poonai paal kudikkiradhu. | The cat drinks milk. |
| `dog_runs.mp3` | நாய் ஓடுகிறது. | naai odugiradhu. | The dog runs. |
| `water.mp3` | தண்ணீர் | thanneer | water |
| `milk.mp3` | பால் | paal | milk |
| `rice.mp3` | சோறு | soru | rice |
| `bread.mp3` | ரொட்டி | rotti | bread |
| `apple.mp3` | ஆப்பிள் | aappil | apple |
| `banana.mp3` | வாழைப்பழம் | vaazhaippazham | banana |
| `mango.mp3` | மாம்பழம் | maambazham | mango |
| `egg.mp3` | முட்டை | muttai | egg |
| `juice.mp3` | பழச்சாறு | pazhachchaaru | juice |
| `ice_cream.mp3` | ஐஸ்கிரீம் | aiskreem | ice cream |
| `eat_rice.mp3` | நான் சோறு சாப்பிடுகிறேன். | naan soru saappidugiren. | I eat rice. |
| `drink_water.mp3` | நான் தண்ணீர் குடிக்கிறேன். | naan thanneer kudikkiren. | I drink water. |
| `hungry.mp3` | எனக்கு பசிக்கிறது. | enakku pasikkiradhu. | I am hungry. |
| `want_icecream.mp3` | எனக்கு ஐஸ்கிரீம் வேண்டும். | enakku aiskreem vendum. | I want ice cream. |
| `head.mp3` | தலை | thalai | head |
| `eye.mp3` | கண் | kan | eye |
| `ear.mp3` | காது | kaadhu | ear |
| `nose.mp3` | மூக்கு | mookku | nose |
| `mouth.mp3` | வாய் | vaai | mouth |
| `hand.mp3` | கை | kai | hand |
| `foot.mp3` | கால் | kaal | foot |
| `hair.mp3` | முடி | mudi | hair |
| `tooth.mp3` | பல் | pal | tooth |
| `face.mp3` | முகம் | mugam | face |
| `two_eyes.mp3` | எனக்கு இரண்டு கண்கள் உள்ளன. | enakku irandu kangal ullana. | I have two eyes. |
| `wash_hands.mp3` | கைகளைக் கழுவு. | kaigalaik kazhuvu. | Wash your hands. |
| `hair_black.mp3` | என் முடி கருப்பாக இருக்கிறது. | en mudi karuppaaga irukkiradhu. | My hair is black. |
| `house.mp3` | வீடு | veedu | house |
| `school.mp3` | பள்ளி | palli | school |
| `book.mp3` | புத்தகம் | puththagam | book |
| `pen.mp3` | பேனா | penaa | pen |
| `teacher.mp3` | ஆசிரியர் | aasiriyar | teacher |
| `chair.mp3` | நாற்காலி | naarkaali | chair |
| `door.mp3` | கதவு | kadhavu | door |
| `ball.mp3` | பந்து | pandhu | ball |
| `bag.mp3` | பை | pai | bag |
| `computer.mp3` | கணினி | kanini | computer |
| `go_school.mp3` | நான் பள்ளிக்குப் போகிறேன். | naan pallikkup pogiren. | I go to school. |
| `my_book.mp3` | இது என் புத்தகம். | idhu en puththagam. | This is my book. |
| `where_bag.mp3` | என் பை எங்கே? | en pai enge? | Where is my bag? |
| `eat.mp3` | சாப்பிடுவது | saappiduvadhu | to eat |
| `drink.mp3` | குடிப்பது | kudippadhu | to drink |
| `go.mp3` | போவது | povadhu | to go |
| `come.mp3` | வருவது | varuvadhu | to come |
| `play.mp3` | விளையாடுவது | vilaiyaaduvadhu | to play |
| `read.mp3` | படிப்பது | padippadhu | to read |
| `write.mp3` | எழுதுவது | ezhudhuvadhu | to write |
| `sleep.mp3` | தூங்குவது | thoonguvadhu | to sleep |
| `run.mp3` | ஓடுவது | oduvadhu | to run |
| `swim.mp3` | நீந்துவது | neendhuvadhu | to swim |
| `play_friend.mp3` | நான் என் நண்பனுடன் விளையாடுகிறேன். | naan en nanbanudan vilaiyaadugiren. | I play with my friend. |
| `come_here.mp3` | இங்கே வா! | inge vaa! | Come here! |
| `lets_go.mp3` | வா போகலாம்! | vaa pogalaam! | Let's go! |
| `like_swim.mp3` | எனக்கு நீந்துவது பிடிக்கும். | enakku neendhuvadhu pidikkum. | I like to swim. |
| `sun.mp3` | சூரியன் | sooriyan | sun |
| `moon.mp3` | நிலா | nilaa | moon |
| `star.mp3` | நட்சத்திரம் | natchaththiram | star |
| `rain.mp3` | மழை | mazhai | rain |
| `tree.mp3` | மரம் | maram | tree |
| `flower.mp3` | பூ | poo | flower |
| `sea.mp3` | கடல் | kadal | sea |
| `mountain.mp3` | மலை | malai | mountain |
| `cloud.mp3` | மேகம் | megam | cloud |
| `snow.mp3` | பனி | pani | snow |
| `raining.mp3` | மழை பெய்கிறது. | mazhai peygiradhu. | It is raining. |
| `sun_hot.mp3` | வெயில் சூடாக இருக்கிறது. | veyil soodaaga irukkiradhu. | The sun is hot. |
| `see_moon.mp3` | நான் நிலாவைப் பார்க்கிறேன். | naan nilaavaip paarkkiren. | I see the moon. |
| `big.mp3` | பெரிய | periya | big |
| `small.mp3` | சிறிய | siriya | small |
| `happy.mp3` | மகிழ்ச்சி | magizhchchi | happy |
| `sad.mp3` | சோகம் | sogam | sad |
| `hot.mp3` | சூடு | soodu | hot |
| `cold.mp3` | குளிர் | kulir | cold |
| `good.mp3` | நல்ல | nalla | good |
| `bad.mp3` | கெட்ட | ketta | bad |
| `fast.mp3` | வேகமாக | vegamaaga | fast |
| `slow.mp3` | மெதுவாக | medhuvaaga | slow |
| `happy_me.mp3` | நான் மகிழ்ச்சியாக இருக்கிறேன். | naan magizhchchiyaaga irukkiren. | I am happy. |
| `dog_fast.mp3` | என் நாய் வேகமாக ஓடுகிறது. | en naai vegamaaga odugiradhu. | My dog is fast. |
| `cold_today.mp3` | இன்று குளிராக இருக்கிறது. | indru kuliraaga irukkiradhu. | It is cold today. |
| `today.mp3` | இன்று | indru | today |
| `tomorrow.mp3` | நாளை | naalai | tomorrow |
| `yesterday.mp3` | நேற்று | netru | yesterday |
| `morning.mp3` | காலை | kaalai | morning |
| `night.mp3` | இரவு | iravu | night |
| `day.mp3` | நாள் | naal | day |
| `week.mp3` | வாரம் | vaaram | week |
| `sunday.mp3` | ஞாயிற்றுக்கிழமை | gnaayitrukkizhamai | Sunday |
| `monday.mp3` | திங்கட்கிழமை | thingatkizhamai | Monday |
| `saturday.mp3` | சனிக்கிழமை | sanikkizhamai | Saturday |
| `today_monday.mp3` | இன்று திங்கட்கிழமை. | indru thingatkizhamai. | Today is Monday. |
| `see_tomorrow.mp3` | நாளை சந்திப்போம். | naalai sandhippom. | See you tomorrow. |
| `sleep_night.mp3` | நான் இரவில் தூங்குகிறேன். | naan iravil thoongugiren. | I sleep at night. |
| `L_b85.mp3` | அ | a | letter அ |
| `L_b86.mp3` | ஆ | aa | letter ஆ |
| `L_b87.mp3` | இ | i | letter இ |
| `L_b88.mp3` | ஈ | ee | letter ஈ |
| `L_b89.mp3` | உ | u | letter உ |
| `L_b8a.mp3` | ஊ | oo | letter ஊ |
| `L_b8e.mp3` | எ | e | letter எ |
| `L_b8f.mp3` | ஏ | ē | letter ஏ |
| `L_b90.mp3` | ஐ | ai | letter ஐ |
| `L_b92.mp3` | ஒ | o | letter ஒ |
| `L_b93.mp3` | ஓ | ō | letter ஓ |
| `L_b94.mp3` | ஔ | au | letter ஔ |
| `L_b83.mp3` | ஃ | akh | letter ஃ |
| `L_b95.mp3` | க | ka | letter க |
| `L_b9a.mp3` | ச | cha / sa | letter ச |
| `L_b9f.mp3` | ட | ṭa | letter ட |
| `L_ba4.mp3` | த | tha | letter த |
| `L_baa.mp3` | ப | pa | letter ப |
| `L_bb1.mp3` | ற | ṟa | letter ற |
| `L_b99.mp3` | ங | nga | letter ங |
| `L_b9e.mp3` | ஞ | nya | letter ஞ |
| `L_ba3.mp3` | ண | ṇa | letter ண |
| `L_ba8.mp3` | ந | na | letter ந |
| `L_bae.mp3` | ம | ma | letter ம |
| `L_ba9.mp3` | ன | ṉa | letter ன |
| `L_baf.mp3` | ய | ya | letter ய |
| `L_bb0.mp3` | ர | ra | letter ர |
| `L_bb2.mp3` | ல | la | letter ல |
| `L_bb5.mp3` | வ | va | letter வ |
| `L_bb4.mp3` | ழ | zha | letter ழ |
| `L_bb3.mp3` | ள | ḷa | letter ள |
| `L_b9c.mp3` | ஜ | ja | letter ஜ |
| `L_bb7.mp3` | ஷ | sha | letter ஷ |
| `L_bb8.mp3` | ஸ | sa | letter ஸ |
| `L_bb9.mp3` | ஹ | ha | letter ஹ |
| `L_b95-bcd-bb7.mp3` | க்ஷ | ksha | letter க்ஷ |

## Malayalam (മലയാളം): 206 clips

| File | Say this | Sounds like | English |
|---|---|---|---|
| `hello.mp3` | നമസ്കാരം | namaskaaram | hello |
| `goodbye.mp3` | പോയിട്ട് വരാം | poyittu varaam | goodbye |
| `thanks.mp3` | നന്ദി | nandi | thank you |
| `please.mp3` | ദയവായി | dayavaayi | please |
| `yes.mp3` | അതെ | athe | yes |
| `no.mp3` | ഇല്ല | illa | no |
| `sorry.mp3` | ക്ഷമിക്കണം | kshamikkanam | sorry |
| `friend.mp3` | കൂട്ടുകാരൻ | koottukaaran | friend |
| `good_morning.mp3` | സുപ്രഭാതം | suprabhaatham | good morning |
| `good_night.mp3` | ശുഭരാത്രി | shubharaathri | good night |
| `how_are_you.mp3` | നിങ്ങൾക്ക് സുഖമാണോ? | ningalkku sukhamaano? | How are you? |
| `i_am_fine.mp3` | എനിക്ക് സുഖമാണ്. | enikku sukhamaanu. | I am fine. |
| `whats_your_name.mp3` | നിങ്ങളുടെ പേര് എന്താണ്? | ningalude peru enthaanu? | What is your name? |
| `my_name.mp3` | എന്റെ പേര് ലിയോ. | ente peru Leo. | My name is Leo. |
| `mother.mp3` | അമ്മ | amma | mother |
| `father.mp3` | അച്ഛൻ | achchan | father |
| `brother.mp3` | ചേട്ടൻ | chettan | brother |
| `sister.mp3` | ചേച്ചി | chechi | sister |
| `grandmother.mp3` | അമ്മൂമ്മ | ammoomma | grandmother |
| `grandfather.mp3` | അപ്പൂപ്പൻ | appooppan | grandfather |
| `baby.mp3` | വാവ | vaava | baby |
| `family.mp3` | കുടുംബം | kudumbam | family |
| `this_is_mother.mp3` | ഇത് എന്റെ അമ്മയാണ്. | ithu ente ammayaanu. | This is my mother. |
| `love_family.mp3` | ഞാൻ എന്റെ കുടുംബത്തെ സ്നേഹിക്കുന്നു. | njaan ente kudumbaththe snehikkunnu. | I love my family. |
| `have_brother.mp3` | എനിക്ക് ഒരു ചേട്ടനുണ്ട്. | enikku oru chettanundu. | I have a brother. |
| `one.mp3` | ഒന്ന് | onnu | one |
| `two.mp3` | രണ്ട് | randu | two |
| `three.mp3` | മൂന്ന് | moonnu | three |
| `four.mp3` | നാല് | naalu | four |
| `five.mp3` | അഞ്ച് | anju | five |
| `six.mp3` | ആറ് | aaru | six |
| `seven.mp3` | ഏഴ് | ezhu | seven |
| `eight.mp3` | എട്ട് | ettu | eight |
| `nine.mp3` | ഒമ്പത് | ombathu | nine |
| `ten.mp3` | പത്ത് | paththu | ten |
| `age.mp3` | എനിക്ക് ഒമ്പത് വയസ്സായി. | enikku ombathu vayassaayi. | I am nine years old. |
| `three_friends.mp3` | എനിക്ക് മൂന്ന് കൂട്ടുകാരുണ്ട്. | enikku moonnu koottukaarundu. | I have three friends. |
| `red.mp3` | ചുവപ്പ് | chuvappu | red |
| `blue.mp3` | നീല | neela | blue |
| `green.mp3` | പച്ച | pachcha | green |
| `yellow.mp3` | മഞ്ഞ | manja | yellow |
| `black.mp3` | കറുപ്പ് | karuppu | black |
| `white.mp3` | വെള്ള | vella | white |
| `orange.mp3` | ഓറഞ്ച് | oranju | orange |
| `pink.mp3` | പിങ്ക് | pink | pink |
| `purple.mp3` | ഊത | ootha | purple |
| `brown.mp3` | തവിട്ട് | thavittu | brown |
| `sky_blue.mp3` | ആകാശം നീലയാണ്. | aakaasham neelayaanu. | The sky is blue. |
| `like_green.mp3` | എനിക്ക് പച്ച നിറം ഇഷ്ടമാണ്. | enikku pachcha niram ishtamaanu. | I like green. |
| `apple_red.mp3` | ആപ്പിൾ ചുവന്നതാണ്. | aappil chuvannathaanu. | The apple is red. |
| `dog.mp3` | നായ | naaya | dog |
| `cat.mp3` | പൂച്ച | poochcha | cat |
| `dolphin.mp3` | ഡോൾഫിൻ | dolphin | dolphin |
| `fish.mp3` | മീൻ | meen | fish |
| `bird.mp3` | പക്ഷി | pakshi | bird |
| `elephant.mp3` | ആന | aana | elephant |
| `lion.mp3` | സിംഹം | simham | lion |
| `monkey.mp3` | കുരങ്ങ് | kurangu | monkey |
| `cow.mp3` | പശു | pashu | cow |
| `turtle.mp3` | ആമ | aama | turtle |
| `like_dolphins.mp3` | എനിക്ക് ഡോൾഫിനുകളെ ഇഷ്ടമാണ്. | enikku dolphinukale ishtamaanu. | I like dolphins. |
| `cat_milk.mp3` | പൂച്ച പാൽ കുടിക്കുന്നു. | poochcha paal kudikkunnu. | The cat drinks milk. |
| `dog_runs.mp3` | നായ ഓടുന്നു. | naaya odunnu. | The dog runs. |
| `water.mp3` | വെള്ളം | vellam | water |
| `milk.mp3` | പാൽ | paal | milk |
| `rice.mp3` | ചോറ് | choru | rice |
| `bread.mp3` | റൊട്ടി | rotti | bread |
| `apple.mp3` | ആപ്പിൾ | aappil | apple |
| `banana.mp3` | പഴം | pazham | banana |
| `mango.mp3` | മാമ്പഴം | maambazham | mango |
| `egg.mp3` | മുട്ട | mutta | egg |
| `juice.mp3` | ജ്യൂസ് | jyoos | juice |
| `ice_cream.mp3` | ഐസ്ക്രീം | aiskreem | ice cream |
| `eat_rice.mp3` | ഞാൻ ചോറ് കഴിക്കുന്നു. | njaan choru kazhikkunnu. | I eat rice. |
| `drink_water.mp3` | ഞാൻ വെള്ളം കുടിക്കുന്നു. | njaan vellam kudikkunnu. | I drink water. |
| `hungry.mp3` | എനിക്ക് വിശക്കുന്നു. | enikku vishakkunnu. | I am hungry. |
| `want_icecream.mp3` | എനിക്ക് ഐസ്ക്രീം വേണം. | enikku aiskreem venam. | I want ice cream. |
| `head.mp3` | തല | thala | head |
| `eye.mp3` | കണ്ണ് | kannu | eye |
| `ear.mp3` | ചെവി | chevi | ear |
| `nose.mp3` | മൂക്ക് | mookku | nose |
| `mouth.mp3` | വായ | vaaya | mouth |
| `hand.mp3` | കൈ | kai | hand |
| `foot.mp3` | കാൽ | kaal | foot |
| `hair.mp3` | മുടി | mudi | hair |
| `tooth.mp3` | പല്ല് | pallu | tooth |
| `face.mp3` | മുഖം | mukham | face |
| `two_eyes.mp3` | എനിക്ക് രണ്ട് കണ്ണുകളുണ്ട്. | enikku randu kannukalundu. | I have two eyes. |
| `wash_hands.mp3` | കൈ കഴുകൂ. | kai kazhukoo. | Wash your hands. |
| `hair_black.mp3` | എന്റെ മുടി കറുത്തതാണ്. | ente mudi karuththathaanu. | My hair is black. |
| `house.mp3` | വീട് | veedu | house |
| `school.mp3` | സ്കൂൾ | skool | school |
| `book.mp3` | പുസ്തകം | pusthakam | book |
| `pen.mp3` | പേന | pena | pen |
| `teacher.mp3` | ടീച്ചർ | teechar | teacher |
| `chair.mp3` | കസേര | kasera | chair |
| `door.mp3` | വാതിൽ | vaathil | door |
| `ball.mp3` | പന്ത് | panthu | ball |
| `bag.mp3` | ബാഗ് | baag | bag |
| `computer.mp3` | കമ്പ്യൂട്ടർ | kampyoottar | computer |
| `go_school.mp3` | ഞാൻ സ്കൂളിൽ പോകുന്നു. | njaan skoolil pokunnu. | I go to school. |
| `my_book.mp3` | ഇത് എന്റെ പുസ്തകമാണ്. | ithu ente pusthakamaanu. | This is my book. |
| `where_bag.mp3` | എന്റെ ബാഗ് എവിടെ? | ente baag evide? | Where is my bag? |
| `eat.mp3` | കഴിക്കുക | kazhikkuka | to eat |
| `drink.mp3` | കുടിക്കുക | kudikkuka | to drink |
| `go.mp3` | പോകുക | pokuka | to go |
| `come.mp3` | വരുക | varuka | to come |
| `play.mp3` | കളിക്കുക | kalikkuka | to play |
| `read.mp3` | വായിക്കുക | vaayikkuka | to read |
| `write.mp3` | എഴുതുക | ezhuthuka | to write |
| `sleep.mp3` | ഉറങ്ങുക | uranguka | to sleep |
| `run.mp3` | ഓടുക | oduka | to run |
| `swim.mp3` | നീന്തുക | neenthuka | to swim |
| `play_friend.mp3` | ഞാൻ എന്റെ കൂട്ടുകാരനോടൊപ്പം കളിക്കുന്നു. | njaan ente koottukaaranodoppam kalikkunnu. | I play with my friend. |
| `come_here.mp3` | ഇവിടെ വാ! | ivide vaa! | Come here! |
| `lets_go.mp3` | നമുക്ക് പോകാം! | namukku pokaam! | Let's go! |
| `like_swim.mp3` | എനിക്ക് നീന്താൻ ഇഷ്ടമാണ്. | enikku neenthaan ishtamaanu. | I like to swim. |
| `sun.mp3` | സൂര്യൻ | sooryan | sun |
| `moon.mp3` | ചന്ദ്രൻ | chandran | moon |
| `star.mp3` | നക്ഷത്രം | nakshathram | star |
| `rain.mp3` | മഴ | mazha | rain |
| `tree.mp3` | മരം | maram | tree |
| `flower.mp3` | പൂവ് | poovu | flower |
| `sea.mp3` | കടൽ | kadal | sea |
| `mountain.mp3` | മല | mala | mountain |
| `cloud.mp3` | മേഘം | megham | cloud |
| `snow.mp3` | മഞ്ഞ് | manju | snow |
| `raining.mp3` | മഴ പെയ്യുന്നു. | mazha peyyunnu. | It is raining. |
| `sun_hot.mp3` | വെയിലിന് നല്ല ചൂടാണ്. | veyilinu nalla choodaanu. | The sun is hot. |
| `see_moon.mp3` | ഞാൻ ചന്ദ്രനെ കാണുന്നു. | njaan chandrane kaanunnu. | I see the moon. |
| `big.mp3` | വലിയ | valiya | big |
| `small.mp3` | ചെറിയ | cheriya | small |
| `happy.mp3` | സന്തോഷം | santhosham | happy |
| `sad.mp3` | സങ്കടം | sankadam | sad |
| `hot.mp3` | ചൂട് | choodu | hot |
| `cold.mp3` | തണുപ്പ് | thanuppu | cold |
| `good.mp3` | നല്ല | nalla | good |
| `bad.mp3` | മോശം | mosham | bad |
| `fast.mp3` | വേഗത്തിൽ | vegaththil | fast |
| `slow.mp3` | പതുക്കെ | pathukke | slow |
| `happy_me.mp3` | എനിക്ക് സന്തോഷമാണ്. | enikku santhoshamaanu. | I am happy. |
| `dog_fast.mp3` | എന്റെ നായ വേഗത്തിൽ ഓടുന്നു. | ente naaya vegaththil odunnu. | My dog is fast. |
| `cold_today.mp3` | ഇന്ന് തണുപ്പാണ്. | innu thanuppaanu. | It is cold today. |
| `today.mp3` | ഇന്ന് | innu | today |
| `tomorrow.mp3` | നാളെ | naale | tomorrow |
| `yesterday.mp3` | ഇന്നലെ | innale | yesterday |
| `morning.mp3` | രാവിലെ | raavile | morning |
| `night.mp3` | രാത്രി | raathri | night |
| `day.mp3` | ദിവസം | divasam | day |
| `week.mp3` | ആഴ്ച | aazhcha | week |
| `sunday.mp3` | ഞായറാഴ്ച | njaayaraazhcha | Sunday |
| `monday.mp3` | തിങ്കളാഴ്ച | thinkalaazhcha | Monday |
| `saturday.mp3` | ശനിയാഴ്ച | shaniyaazhcha | Saturday |
| `today_monday.mp3` | ഇന്ന് തിങ്കളാഴ്ചയാണ്. | innu thinkalaazhchayaanu. | Today is Monday. |
| `see_tomorrow.mp3` | നാളെ കാണാം. | naale kaanaam. | See you tomorrow. |
| `sleep_night.mp3` | ഞാൻ രാത്രി ഉറങ്ങുന്നു. | njaan raathri urangunnu. | I sleep at night. |
| `L_d05.mp3` | അ | a | letter അ |
| `L_d06.mp3` | ആ | aa | letter ആ |
| `L_d07.mp3` | ഇ | i | letter ഇ |
| `L_d08.mp3` | ഈ | ee | letter ഈ |
| `L_d09.mp3` | ഉ | u | letter ഉ |
| `L_d0a.mp3` | ഊ | oo | letter ഊ |
| `L_d0b.mp3` | ഋ | ru | letter ഋ |
| `L_d0e.mp3` | എ | e | letter എ |
| `L_d0f.mp3` | ഏ | ē | letter ഏ |
| `L_d10.mp3` | ഐ | ai | letter ഐ |
| `L_d12.mp3` | ഒ | o | letter ഒ |
| `L_d13.mp3` | ഓ | ō | letter ഓ |
| `L_d14.mp3` | ഔ | au | letter ഔ |
| `L_d05-d02.mp3` | അം | am | letter അം |
| `L_d15.mp3` | ക | ka | letter ക |
| `L_d16.mp3` | ഖ | kha | letter ഖ |
| `L_d17.mp3` | ഗ | ga | letter ഗ |
| `L_d18.mp3` | ഘ | gha | letter ഘ |
| `L_d19.mp3` | ങ | nga | letter ങ |
| `L_d1a.mp3` | ച | cha | letter ച |
| `L_d1b.mp3` | ഛ | chha | letter ഛ |
| `L_d1c.mp3` | ജ | ja | letter ജ |
| `L_d1d.mp3` | ഝ | jha | letter ഝ |
| `L_d1e.mp3` | ഞ | nya | letter ഞ |
| `L_d1f.mp3` | ട | ṭa | letter ട |
| `L_d20.mp3` | ഠ | ṭha | letter ഠ |
| `L_d21.mp3` | ഡ | ḍa | letter ഡ |
| `L_d22.mp3` | ഢ | ḍha | letter ഢ |
| `L_d23.mp3` | ണ | ṇa | letter ണ |
| `L_d24.mp3` | ത | tha | letter ത |
| `L_d25.mp3` | ഥ | thha | letter ഥ |
| `L_d26.mp3` | ദ | da | letter ദ |
| `L_d27.mp3` | ധ | dha | letter ധ |
| `L_d28.mp3` | ന | na | letter ന |
| `L_d2a.mp3` | പ | pa | letter പ |
| `L_d2b.mp3` | ഫ | pha | letter ഫ |
| `L_d2c.mp3` | ബ | ba | letter ബ |
| `L_d2d.mp3` | ഭ | bha | letter ഭ |
| `L_d2e.mp3` | മ | ma | letter മ |
| `L_d2f.mp3` | യ | ya | letter യ |
| `L_d30.mp3` | ര | ra | letter ര |
| `L_d32.mp3` | ല | la | letter ല |
| `L_d35.mp3` | വ | va | letter വ |
| `L_d36.mp3` | ശ | sha | letter ശ |
| `L_d37.mp3` | ഷ | ṣha | letter ഷ |
| `L_d38.mp3` | സ | sa | letter സ |
| `L_d39.mp3` | ഹ | ha | letter ഹ |
| `L_d33.mp3` | ള | ḷa | letter ള |
| `L_d34.mp3` | ഴ | zha | letter ഴ |
| `L_d31.mp3` | റ | ṟa | letter റ |

## Kannada (ಕನ್ನಡ): 206 clips

| File | Say this | Sounds like | English |
|---|---|---|---|
| `hello.mp3` | ನಮಸ್ಕಾರ | namaskaara | hello |
| `goodbye.mp3` | ಹೋಗಿ ಬರುತ್ತೇನೆ | hogi baruttene | goodbye |
| `thanks.mp3` | ಧನ್ಯವಾದಗಳು | dhanyavaadagalu | thank you |
| `please.mp3` | ದಯವಿಟ್ಟು | dayavittu | please |
| `yes.mp3` | ಹೌದು | haudu | yes |
| `no.mp3` | ಇಲ್ಲ | illa | no |
| `sorry.mp3` | ಕ್ಷಮಿಸಿ | kshamisi | sorry |
| `friend.mp3` | ಸ್ನೇಹಿತ | snehita | friend |
| `good_morning.mp3` | ಶುಭೋದಯ | shubhodaya | good morning |
| `good_night.mp3` | ಶುಭ ರಾತ್ರಿ | shubha raatri | good night |
| `how_are_you.mp3` | ನೀವು ಹೇಗಿದ್ದೀರಿ? | neevu hegiddeeri? | How are you? |
| `i_am_fine.mp3` | ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ. | naanu chennaagiddene. | I am fine. |
| `whats_your_name.mp3` | ನಿಮ್ಮ ಹೆಸರು ಏನು? | nimma hesaru enu? | What is your name? |
| `my_name.mp3` | ನನ್ನ ಹೆಸರು ಲಿಯೋ. | nanna hesaru Leo. | My name is Leo. |
| `mother.mp3` | ಅಮ್ಮ | amma | mother |
| `father.mp3` | ಅಪ್ಪ | appa | father |
| `brother.mp3` | ಅಣ್ಣ | aṇṇa | brother |
| `sister.mp3` | ಅಕ್ಕ | akka | sister |
| `grandmother.mp3` | ಅಜ್ಜಿ | ajji | grandmother |
| `grandfather.mp3` | ಅಜ್ಜ | ajja | grandfather |
| `baby.mp3` | ಪಾಪು | paapu | baby |
| `family.mp3` | ಕುಟುಂಬ | kutumba | family |
| `this_is_mother.mp3` | ಇವರು ನನ್ನ ಅಮ್ಮ. | ivaru nanna amma. | This is my mother. |
| `love_family.mp3` | ನಾನು ನನ್ನ ಕುಟುಂಬವನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ. | naanu nanna kutumbavannu preetisuttene. | I love my family. |
| `have_brother.mp3` | ನನಗೆ ಒಬ್ಬ ಅಣ್ಣ ಇದ್ದಾನೆ. | nanage obba aṇṇa iddaane. | I have a brother. |
| `one.mp3` | ಒಂದು | ondu | one |
| `two.mp3` | ಎರಡು | eradu | two |
| `three.mp3` | ಮೂರು | mooru | three |
| `four.mp3` | ನಾಲ್ಕು | naalku | four |
| `five.mp3` | ಐದು | aidu | five |
| `six.mp3` | ಆರು | aaru | six |
| `seven.mp3` | ಏಳು | elu | seven |
| `eight.mp3` | ಎಂಟು | entu | eight |
| `nine.mp3` | ಒಂಬತ್ತು | ombattu | nine |
| `ten.mp3` | ಹತ್ತು | hattu | ten |
| `age.mp3` | ನನಗೆ ಒಂಬತ್ತು ವರ್ಷ. | nanage ombattu varsha. | I am nine years old. |
| `three_friends.mp3` | ನನಗೆ ಮೂವರು ಸ್ನೇಹಿತರಿದ್ದಾರೆ. | nanage moovaru snehitariddaare. | I have three friends. |
| `red.mp3` | ಕೆಂಪು | kempu | red |
| `blue.mp3` | ನೀಲಿ | neeli | blue |
| `green.mp3` | ಹಸಿರು | hasiru | green |
| `yellow.mp3` | ಹಳದಿ | haladi | yellow |
| `black.mp3` | ಕಪ್ಪು | kappu | black |
| `white.mp3` | ಬಿಳಿ | bili | white |
| `orange.mp3` | ಕಿತ್ತಳೆ | kittale | orange |
| `pink.mp3` | ಗುಲಾಬಿ | gulaabi | pink |
| `purple.mp3` | ನೇರಳೆ | nerale | purple |
| `brown.mp3` | ಕಂದು | kandu | brown |
| `sky_blue.mp3` | ಆಕಾಶ ನೀಲಿಯಾಗಿದೆ. | aakaasha neeliyaagide. | The sky is blue. |
| `like_green.mp3` | ನನಗೆ ಹಸಿರು ಬಣ್ಣ ಇಷ್ಟ. | nanage hasiru banna ishta. | I like green. |
| `apple_red.mp3` | ಸೇಬು ಕೆಂಪಾಗಿದೆ. | sebu kempaagide. | The apple is red. |
| `dog.mp3` | ನಾಯಿ | naayi | dog |
| `cat.mp3` | ಬೆಕ್ಕು | bekku | cat |
| `dolphin.mp3` | ಡಾಲ್ಫಿನ್ | daalphin | dolphin |
| `fish.mp3` | ಮೀನು | meenu | fish |
| `bird.mp3` | ಹಕ್ಕಿ | hakki | bird |
| `elephant.mp3` | ಆನೆ | aane | elephant |
| `lion.mp3` | ಸಿಂಹ | simha | lion |
| `monkey.mp3` | ಕೋತಿ | koti | monkey |
| `cow.mp3` | ಹಸು | hasu | cow |
| `turtle.mp3` | ಆಮೆ | aame | turtle |
| `like_dolphins.mp3` | ನನಗೆ ಡಾಲ್ಫಿನ್‌ಗಳು ಇಷ್ಟ. | nanage daalphingalu ishta. | I like dolphins. |
| `cat_milk.mp3` | ಬೆಕ್ಕು ಹಾಲು ಕುಡಿಯುತ್ತದೆ. | bekku haalu kudiyuttade. | The cat drinks milk. |
| `dog_runs.mp3` | ನಾಯಿ ಓಡುತ್ತದೆ. | naayi oḍuttade. | The dog runs. |
| `water.mp3` | ನೀರು | neeru | water |
| `milk.mp3` | ಹಾಲು | haalu | milk |
| `rice.mp3` | ಅನ್ನ | anna | rice |
| `bread.mp3` | ಬ್ರೆಡ್ | bred | bread |
| `apple.mp3` | ಸೇಬು | sebu | apple |
| `banana.mp3` | ಬಾಳೆಹಣ್ಣು | baalehannu | banana |
| `mango.mp3` | ಮಾವಿನಹಣ್ಣು | maavinahannu | mango |
| `egg.mp3` | ಮೊಟ್ಟೆ | motte | egg |
| `juice.mp3` | ಹಣ್ಣಿನ ರಸ | hannina rasa | juice |
| `ice_cream.mp3` | ಐಸ್ ಕ್ರೀಮ್ | ais kreem | ice cream |
| `eat_rice.mp3` | ನಾನು ಅನ್ನ ತಿನ್ನುತ್ತೇನೆ. | naanu anna tinnuttene. | I eat rice. |
| `drink_water.mp3` | ನಾನು ನೀರು ಕುಡಿಯುತ್ತೇನೆ. | naanu neeru kudiyuttene. | I drink water. |
| `hungry.mp3` | ನನಗೆ ಹಸಿವಾಗಿದೆ. | nanage hasivaagide. | I am hungry. |
| `want_icecream.mp3` | ನನಗೆ ಐಸ್ ಕ್ರೀಮ್ ಬೇಕು. | nanage ais kreem beku. | I want ice cream. |
| `head.mp3` | ತಲೆ | tale | head |
| `eye.mp3` | ಕಣ್ಣು | kannu | eye |
| `ear.mp3` | ಕಿವಿ | kivi | ear |
| `nose.mp3` | ಮೂಗು | moogu | nose |
| `mouth.mp3` | ಬಾಯಿ | baayi | mouth |
| `hand.mp3` | ಕೈ | kai | hand |
| `foot.mp3` | ಕಾಲು | kaalu | foot |
| `hair.mp3` | ಕೂದಲು | koodalu | hair |
| `tooth.mp3` | ಹಲ್ಲು | hallu | tooth |
| `face.mp3` | ಮುಖ | mukha | face |
| `two_eyes.mp3` | ನನಗೆ ಎರಡು ಕಣ್ಣುಗಳಿವೆ. | nanage eradu kannugalive. | I have two eyes. |
| `wash_hands.mp3` | ಕೈ ತೊಳೆದುಕೋ. | kai toleduko. | Wash your hands. |
| `hair_black.mp3` | ನನ್ನ ಕೂದಲು ಕಪ್ಪಾಗಿದೆ. | nanna koodalu kappaagide. | My hair is black. |
| `house.mp3` | ಮನೆ | mane | house |
| `school.mp3` | ಶಾಲೆ | shaale | school |
| `book.mp3` | ಪುಸ್ತಕ | pustaka | book |
| `pen.mp3` | ಪೆನ್ನು | pennu | pen |
| `teacher.mp3` | ಶಿಕ್ಷಕ | shikshaka | teacher |
| `chair.mp3` | ಕುರ್ಚಿ | kurchi | chair |
| `door.mp3` | ಬಾಗಿಲು | baagilu | door |
| `ball.mp3` | ಚೆಂಡು | chendu | ball |
| `bag.mp3` | ಚೀಲ | cheela | bag |
| `computer.mp3` | ಕಂಪ್ಯೂಟರ್ | kampyootar | computer |
| `go_school.mp3` | ನಾನು ಶಾಲೆಗೆ ಹೋಗುತ್ತೇನೆ. | naanu shaalege hoguttene. | I go to school. |
| `my_book.mp3` | ಇದು ನನ್ನ ಪುಸ್ತಕ. | idu nanna pustaka. | This is my book. |
| `where_bag.mp3` | ನನ್ನ ಚೀಲ ಎಲ್ಲಿದೆ? | nanna cheela ellide? | Where is my bag? |
| `eat.mp3` | ತಿನ್ನುವುದು | tinnuvudu | to eat |
| `drink.mp3` | ಕುಡಿಯುವುದು | kudiyuvudu | to drink |
| `go.mp3` | ಹೋಗುವುದು | hoguvudu | to go |
| `come.mp3` | ಬರುವುದು | baruvudu | to come |
| `play.mp3` | ಆಡುವುದು | aaduvudu | to play |
| `read.mp3` | ಓದುವುದು | oduvudu | to read |
| `write.mp3` | ಬರೆಯುವುದು | bareyuvudu | to write |
| `sleep.mp3` | ಮಲಗುವುದು | malaguvudu | to sleep |
| `run.mp3` | ಓಡುವುದು | oḍuvudu | to run |
| `swim.mp3` | ಈಜುವುದು | eejuvudu | to swim |
| `play_friend.mp3` | ನಾನು ನನ್ನ ಸ್ನೇಹಿತನ ಜೊತೆ ಆಡುತ್ತೇನೆ. | naanu nanna snehitana jote aaduttene. | I play with my friend. |
| `come_here.mp3` | ಇಲ್ಲಿ ಬಾ! | illi baa! | Come here! |
| `lets_go.mp3` | ಹೋಗೋಣ ಬಾ! | hogona baa! | Let's go! |
| `like_swim.mp3` | ನನಗೆ ಈಜುವುದು ಇಷ್ಟ. | nanage eejuvudu ishta. | I like to swim. |
| `sun.mp3` | ಸೂರ್ಯ | soorya | sun |
| `moon.mp3` | ಚಂದ್ರ | chandra | moon |
| `star.mp3` | ನಕ್ಷತ್ರ | nakshatra | star |
| `rain.mp3` | ಮಳೆ | male | rain |
| `tree.mp3` | ಮರ | mara | tree |
| `flower.mp3` | ಹೂವು | hoovu | flower |
| `sea.mp3` | ಸಮುದ್ರ | samudra | sea |
| `mountain.mp3` | ಬೆಟ್ಟ | betta | mountain |
| `cloud.mp3` | ಮೋಡ | moda | cloud |
| `snow.mp3` | ಹಿಮ | hima | snow |
| `raining.mp3` | ಮಳೆ ಬರುತ್ತಿದೆ. | male baruttide. | It is raining. |
| `sun_hot.mp3` | ಬಿಸಿಲು ತುಂಬಾ ಬಿಸಿಯಾಗಿದೆ. | bisilu tumbaa bisiyaagide. | The sun is hot. |
| `see_moon.mp3` | ನಾನು ಚಂದ್ರನನ್ನು ನೋಡುತ್ತಿದ್ದೇನೆ. | naanu chandranannu noduttiddene. | I see the moon. |
| `big.mp3` | ದೊಡ್ಡ | dodda | big |
| `small.mp3` | ಚಿಕ್ಕ | chikka | small |
| `happy.mp3` | ಸಂತೋಷ | santosha | happy |
| `sad.mp3` | ದುಃಖ | duhkha | sad |
| `hot.mp3` | ಬಿಸಿ | bisi | hot |
| `cold.mp3` | ತಣ್ಣಗೆ | tannage | cold |
| `good.mp3` | ಒಳ್ಳೆಯ | olleya | good |
| `bad.mp3` | ಕೆಟ್ಟ | ketta | bad |
| `fast.mp3` | ವೇಗವಾಗಿ | vegavaagi | fast |
| `slow.mp3` | ನಿಧಾನವಾಗಿ | nidhaanavaagi | slow |
| `happy_me.mp3` | ನನಗೆ ಸಂತೋಷವಾಗಿದೆ. | nanage santoshavaagide. | I am happy. |
| `dog_fast.mp3` | ನನ್ನ ನಾಯಿ ವೇಗವಾಗಿ ಓಡುತ್ತದೆ. | nanna naayi vegavaagi oḍuttade. | My dog is fast. |
| `cold_today.mp3` | ಇಂದು ಚಳಿ ಇದೆ. | indu chali ide. | It is cold today. |
| `today.mp3` | ಇಂದು | indu | today |
| `tomorrow.mp3` | ನಾಳೆ | naale | tomorrow |
| `yesterday.mp3` | ನಿನ್ನೆ | ninne | yesterday |
| `morning.mp3` | ಬೆಳಿಗ್ಗೆ | beligge | morning |
| `night.mp3` | ರಾತ್ರಿ | raatri | night |
| `day.mp3` | ದಿನ | dina | day |
| `week.mp3` | ವಾರ | vaara | week |
| `sunday.mp3` | ಭಾನುವಾರ | bhaanuvaara | Sunday |
| `monday.mp3` | ಸೋಮವಾರ | somavaara | Monday |
| `saturday.mp3` | ಶನಿವಾರ | shanivaara | Saturday |
| `today_monday.mp3` | ಇಂದು ಸೋಮವಾರ. | indu somavaara. | Today is Monday. |
| `see_tomorrow.mp3` | ನಾಳೆ ಸಿಗೋಣ. | naale sigona. | See you tomorrow. |
| `sleep_night.mp3` | ನಾನು ರಾತ್ರಿ ಮಲಗುತ್ತೇನೆ. | naanu raatri malaguttene. | I sleep at night. |
| `L_c85.mp3` | ಅ | a | letter ಅ |
| `L_c86.mp3` | ಆ | aa | letter ಆ |
| `L_c87.mp3` | ಇ | i | letter ಇ |
| `L_c88.mp3` | ಈ | ee | letter ಈ |
| `L_c89.mp3` | ಉ | u | letter ಉ |
| `L_c8a.mp3` | ಊ | oo | letter ಊ |
| `L_c8b.mp3` | ಋ | ru | letter ಋ |
| `L_c8e.mp3` | ಎ | e | letter ಎ |
| `L_c8f.mp3` | ಏ | ē | letter ಏ |
| `L_c90.mp3` | ಐ | ai | letter ಐ |
| `L_c92.mp3` | ಒ | o | letter ಒ |
| `L_c93.mp3` | ಓ | ō | letter ಓ |
| `L_c94.mp3` | ಔ | au | letter ಔ |
| `L_c85-c82.mp3` | ಅಂ | am | letter ಅಂ |
| `L_c85-c83.mp3` | ಅಃ | aha | letter ಅಃ |
| `L_c95.mp3` | ಕ | ka | letter ಕ |
| `L_c96.mp3` | ಖ | kha | letter ಖ |
| `L_c97.mp3` | ಗ | ga | letter ಗ |
| `L_c98.mp3` | ಘ | gha | letter ಘ |
| `L_c99.mp3` | ಙ | nga | letter ಙ |
| `L_c9a.mp3` | ಚ | cha | letter ಚ |
| `L_c9b.mp3` | ಛ | chha | letter ಛ |
| `L_c9c.mp3` | ಜ | ja | letter ಜ |
| `L_c9d.mp3` | ಝ | jha | letter ಝ |
| `L_c9e.mp3` | ಞ | nya | letter ಞ |
| `L_c9f.mp3` | ಟ | ṭa | letter ಟ |
| `L_ca0.mp3` | ಠ | ṭha | letter ಠ |
| `L_ca1.mp3` | ಡ | ḍa | letter ಡ |
| `L_ca2.mp3` | ಢ | ḍha | letter ಢ |
| `L_ca3.mp3` | ಣ | ṇa | letter ಣ |
| `L_ca4.mp3` | ತ | ta | letter ತ |
| `L_ca5.mp3` | ಥ | tha | letter ಥ |
| `L_ca6.mp3` | ದ | da | letter ದ |
| `L_ca7.mp3` | ಧ | dha | letter ಧ |
| `L_ca8.mp3` | ನ | na | letter ನ |
| `L_caa.mp3` | ಪ | pa | letter ಪ |
| `L_cab.mp3` | ಫ | pha | letter ಫ |
| `L_cac.mp3` | ಬ | ba | letter ಬ |
| `L_cad.mp3` | ಭ | bha | letter ಭ |
| `L_cae.mp3` | ಮ | ma | letter ಮ |
| `L_caf.mp3` | ಯ | ya | letter ಯ |
| `L_cb0.mp3` | ರ | ra | letter ರ |
| `L_cb2.mp3` | ಲ | la | letter ಲ |
| `L_cb5.mp3` | ವ | va | letter ವ |
| `L_cb6.mp3` | ಶ | sha | letter ಶ |
| `L_cb7.mp3` | ಷ | ṣha | letter ಷ |
| `L_cb8.mp3` | ಸ | sa | letter ಸ |
| `L_cb9.mp3` | ಹ | ha | letter ಹ |
| `L_cb3.mp3` | ಳ | ḷa | letter ಳ |
| `L_c95-ccd-cb7.mp3` | ಕ್ಷ | ksha | letter ಕ್ಷ |

## Marathi (मराठी): 205 clips

| File | Say this | Sounds like | English |
|---|---|---|---|
| `hello.mp3` | नमस्कार | namaskaar | hello |
| `goodbye.mp3` | पुन्हा भेटू | punhaa bhetoo | goodbye |
| `thanks.mp3` | धन्यवाद | dhanyavaad | thank you |
| `please.mp3` | कृपया | krupayaa | please |
| `yes.mp3` | हो | ho | yes |
| `no.mp3` | नाही | naahi | no |
| `sorry.mp3` | माफ करा | maaf karaa | sorry |
| `friend.mp3` | मित्र | mitra | friend |
| `good_morning.mp3` | सुप्रभात | suprabhaat | good morning |
| `good_night.mp3` | शुभ रात्री | shubh raatri | good night |
| `how_are_you.mp3` | तुम्ही कसे आहात? | tumhi kase aahaat? | How are you? |
| `i_am_fine.mp3` | मी छान आहे. | mee chhaan aahe. | I am fine. |
| `whats_your_name.mp3` | तुमचे नाव काय आहे? | tumche naav kaay aahe? | What is your name? |
| `my_name.mp3` | माझे नाव लिओ आहे. | maajhe naav Leo aahe. | My name is Leo. |
| `mother.mp3` | आई | aai | mother |
| `father.mp3` | बाबा | baabaa | father |
| `brother.mp3` | भाऊ | bhaau | brother |
| `sister.mp3` | बहीण | baheen | sister |
| `grandmother.mp3` | आजी | aaji | grandmother |
| `grandfather.mp3` | आजोबा | aajobaa | grandfather |
| `baby.mp3` | बाळ | baal | baby |
| `family.mp3` | कुटुंब | kutumb | family |
| `this_is_mother.mp3` | ही माझी आई आहे. | hee maajhi aai aahe. | This is my mother. |
| `love_family.mp3` | माझे माझ्या कुटुंबावर प्रेम आहे. | maajhe maajhyaa kutumbaavar prem aahe. | I love my family. |
| `have_brother.mp3` | मला एक भाऊ आहे. | malaa ek bhaau aahe. | I have a brother. |
| `one.mp3` | एक | ek | one |
| `two.mp3` | दोन | don | two |
| `three.mp3` | तीन | teen | three |
| `four.mp3` | चार | chaar | four |
| `five.mp3` | पाच | paach | five |
| `six.mp3` | सहा | sahaa | six |
| `seven.mp3` | सात | saat | seven |
| `eight.mp3` | आठ | aath | eight |
| `nine.mp3` | नऊ | nau | nine |
| `ten.mp3` | दहा | dahaa | ten |
| `age.mp3` | मी नऊ वर्षांचा आहे. | mee nau varshaanchaa aahe. | I am nine years old. |
| `three_friends.mp3` | मला तीन मित्र आहेत. | malaa teen mitra aahet. | I have three friends. |
| `red.mp3` | लाल | laal | red |
| `blue.mp3` | निळा | nilaa | blue |
| `green.mp3` | हिरवा | hirvaa | green |
| `yellow.mp3` | पिवळा | pivlaa | yellow |
| `black.mp3` | काळा | kaalaa | black |
| `white.mp3` | पांढरा | paandharaa | white |
| `orange.mp3` | नारिंगी | naaringi | orange |
| `pink.mp3` | गुलाबी | gulaabi | pink |
| `purple.mp3` | जांभळा | jaambhlaa | purple |
| `brown.mp3` | तपकिरी | tapkiri | brown |
| `sky_blue.mp3` | आकाश निळे आहे. | aakaash nile aahe. | The sky is blue. |
| `like_green.mp3` | मला हिरवा रंग आवडतो. | malaa hirvaa rang aavadto. | I like green. |
| `apple_red.mp3` | सफरचंद लाल आहे. | safarchand laal aahe. | The apple is red. |
| `dog.mp3` | कुत्रा | kutraa | dog |
| `cat.mp3` | मांजर | maanjar | cat |
| `dolphin.mp3` | डॉल्फिन | dolphin | dolphin |
| `fish.mp3` | मासा | maasaa | fish |
| `bird.mp3` | पक्षी | pakshi | bird |
| `elephant.mp3` | हत्ती | hatti | elephant |
| `lion.mp3` | सिंह | sinha | lion |
| `monkey.mp3` | माकड | maakad | monkey |
| `cow.mp3` | गाय | gaay | cow |
| `turtle.mp3` | कासव | kaasav | turtle |
| `like_dolphins.mp3` | मला डॉल्फिन आवडतात. | malaa dolphin aavadtaat. | I like dolphins. |
| `cat_milk.mp3` | मांजर दूध पिते. | maanjar doodh pite. | The cat drinks milk. |
| `dog_runs.mp3` | कुत्रा पळतो. | kutraa palto. | The dog runs. |
| `water.mp3` | पाणी | paani | water |
| `milk.mp3` | दूध | doodh | milk |
| `rice.mp3` | भात | bhaat | rice |
| `bread.mp3` | पाव | paav | bread |
| `apple.mp3` | सफरचंद | safarchand | apple |
| `banana.mp3` | केळे | kele | banana |
| `mango.mp3` | आंबा | aambaa | mango |
| `egg.mp3` | अंडे | ande | egg |
| `juice.mp3` | रस | ras | juice |
| `ice_cream.mp3` | आईस्क्रीम | aaiskreem | ice cream |
| `eat_rice.mp3` | मी भात खातो. | mee bhaat khaato. | I eat rice. |
| `drink_water.mp3` | मी पाणी पितो. | mee paani pito. | I drink water. |
| `hungry.mp3` | मला भूक लागली आहे. | malaa bhook laagli aahe. | I am hungry. |
| `want_icecream.mp3` | मला आईस्क्रीम हवे आहे. | malaa aaiskreem have aahe. | I want ice cream. |
| `head.mp3` | डोके | doke | head |
| `eye.mp3` | डोळा | dolaa | eye |
| `ear.mp3` | कान | kaan | ear |
| `nose.mp3` | नाक | naak | nose |
| `mouth.mp3` | तोंड | tond | mouth |
| `hand.mp3` | हात | haat | hand |
| `foot.mp3` | पाय | paay | foot |
| `hair.mp3` | केस | kes | hair |
| `tooth.mp3` | दात | daat | tooth |
| `face.mp3` | चेहरा | chehraa | face |
| `two_eyes.mp3` | मला दोन डोळे आहेत. | malaa don dole aahet. | I have two eyes. |
| `wash_hands.mp3` | हात धू. | haat dhoo. | Wash your hands. |
| `hair_black.mp3` | माझे केस काळे आहेत. | maajhe kes kaale aahet. | My hair is black. |
| `house.mp3` | घर | ghar | house |
| `school.mp3` | शाळा | shaalaa | school |
| `book.mp3` | पुस्तक | pustak | book |
| `pen.mp3` | पेन | pen | pen |
| `teacher.mp3` | शिक्षक | shikshak | teacher |
| `chair.mp3` | खुर्ची | khurchi | chair |
| `door.mp3` | दार | daar | door |
| `ball.mp3` | चेंडू | chendoo | ball |
| `bag.mp3` | पिशवी | pishvi | bag |
| `computer.mp3` | संगणक | sanganak | computer |
| `go_school.mp3` | मी शाळेत जातो. | mee shaalet jaato. | I go to school. |
| `my_book.mp3` | हे माझे पुस्तक आहे. | he maajhe pustak aahe. | This is my book. |
| `where_bag.mp3` | माझी पिशवी कुठे आहे? | maajhi pishvi kuthe aahe? | Where is my bag? |
| `eat.mp3` | खाणे | khaane | to eat |
| `drink.mp3` | पिणे | pine | to drink |
| `go.mp3` | जाणे | jaane | to go |
| `come.mp3` | येणे | yene | to come |
| `play.mp3` | खेळणे | khelne | to play |
| `read.mp3` | वाचणे | vaachne | to read |
| `write.mp3` | लिहिणे | lihine | to write |
| `sleep.mp3` | झोपणे | jhopne | to sleep |
| `run.mp3` | पळणे | palne | to run |
| `swim.mp3` | पोहणे | pohne | to swim |
| `play_friend.mp3` | मी माझ्या मित्राबरोबर खेळतो. | mee maajhyaa mitraabarobar khelto. | I play with my friend. |
| `come_here.mp3` | इकडे ये! | ikade ye! | Come here! |
| `lets_go.mp3` | चला जाऊया! | chalaa jaauyaa! | Let's go! |
| `like_swim.mp3` | मला पोहायला आवडते. | malaa pohaayalaa aavadte. | I like to swim. |
| `sun.mp3` | सूर्य | soorya | sun |
| `moon.mp3` | चंद्र | chandra | moon |
| `star.mp3` | तारा | taaraa | star |
| `rain.mp3` | पाऊस | paaus | rain |
| `tree.mp3` | झाड | jhaad | tree |
| `flower.mp3` | फूल | phool | flower |
| `sea.mp3` | समुद्र | samudra | sea |
| `mountain.mp3` | डोंगर | dongar | mountain |
| `cloud.mp3` | ढग | dhag | cloud |
| `snow.mp3` | बर्फ | barf | snow |
| `raining.mp3` | पाऊस पडत आहे. | paaus padat aahe. | It is raining. |
| `sun_hot.mp3` | ऊन खूप गरम आहे. | oon khoop garam aahe. | The sun is hot. |
| `see_moon.mp3` | मी चंद्र पाहतो. | mee chandra paahto. | I see the moon. |
| `big.mp3` | मोठा | mothaa | big |
| `small.mp3` | लहान | lahaan | small |
| `happy.mp3` | आनंद | aanand | happy |
| `sad.mp3` | दुःख | duhkha | sad |
| `hot.mp3` | गरम | garam | hot |
| `cold.mp3` | थंड | thand | cold |
| `good.mp3` | चांगला | chaanglaa | good |
| `bad.mp3` | वाईट | vaait | bad |
| `fast.mp3` | वेगाने | vegaane | fast |
| `slow.mp3` | हळू | halu | slow |
| `happy_me.mp3` | मी आनंदी आहे. | mee aanandi aahe. | I am happy. |
| `dog_fast.mp3` | माझा कुत्रा वेगाने पळतो. | maajhaa kutraa vegaane palto. | My dog is fast. |
| `cold_today.mp3` | आज थंडी आहे. | aaj thandi aahe. | It is cold today. |
| `today.mp3` | आज | aaj | today |
| `tomorrow.mp3` | उद्या | udyaa | tomorrow |
| `yesterday.mp3` | काल | kaal | yesterday |
| `morning.mp3` | सकाळ | sakaal | morning |
| `night.mp3` | रात्र | raatra | night |
| `day.mp3` | दिवस | divas | day |
| `week.mp3` | आठवडा | aathavdaa | week |
| `sunday.mp3` | रविवार | ravivaar | Sunday |
| `monday.mp3` | सोमवार | somvaar | Monday |
| `saturday.mp3` | शनिवार | shanivaar | Saturday |
| `today_monday.mp3` | आज सोमवार आहे. | aaj somvaar aahe. | Today is Monday. |
| `see_tomorrow.mp3` | उद्या भेटू. | udyaa bhetoo. | See you tomorrow. |
| `sleep_night.mp3` | मी रात्री झोपतो. | mee raatri jhopto. | I sleep at night. |
| `L_905.mp3` | अ | a | letter अ |
| `L_906.mp3` | आ | aa | letter आ |
| `L_907.mp3` | इ | i | letter इ |
| `L_908.mp3` | ई | ee | letter ई |
| `L_909.mp3` | उ | u | letter उ |
| `L_90a.mp3` | ऊ | oo | letter ऊ |
| `L_90b.mp3` | ऋ | ru | letter ऋ |
| `L_90f.mp3` | ए | e | letter ए |
| `L_910.mp3` | ऐ | ai | letter ऐ |
| `L_913.mp3` | ओ | o | letter ओ |
| `L_914.mp3` | औ | au | letter औ |
| `L_905-902.mp3` | अं | am | letter अं |
| `L_905-903.mp3` | अः | aha | letter अः |
| `L_915.mp3` | क | ka | letter क |
| `L_916.mp3` | ख | kha | letter ख |
| `L_917.mp3` | ग | ga | letter ग |
| `L_918.mp3` | घ | gha | letter घ |
| `L_919.mp3` | ङ | nga | letter ङ |
| `L_91a.mp3` | च | cha | letter च |
| `L_91b.mp3` | छ | chha | letter छ |
| `L_91c.mp3` | ज | ja | letter ज |
| `L_91d.mp3` | झ | jha | letter झ |
| `L_91e.mp3` | ञ | nya | letter ञ |
| `L_91f.mp3` | ट | ṭa | letter ट |
| `L_920.mp3` | ठ | ṭha | letter ठ |
| `L_921.mp3` | ड | ḍa | letter ड |
| `L_922.mp3` | ढ | ḍha | letter ढ |
| `L_923.mp3` | ण | ṇa | letter ण |
| `L_924.mp3` | त | ta | letter त |
| `L_925.mp3` | थ | tha | letter थ |
| `L_926.mp3` | द | da | letter द |
| `L_927.mp3` | ध | dha | letter ध |
| `L_928.mp3` | न | na | letter न |
| `L_92a.mp3` | प | pa | letter प |
| `L_92b.mp3` | फ | pha | letter फ |
| `L_92c.mp3` | ब | ba | letter ब |
| `L_92d.mp3` | भ | bha | letter भ |
| `L_92e.mp3` | म | ma | letter म |
| `L_92f.mp3` | य | ya | letter य |
| `L_930.mp3` | र | ra | letter र |
| `L_932.mp3` | ल | la | letter ल |
| `L_935.mp3` | व | va | letter व |
| `L_936.mp3` | श | sha | letter श |
| `L_937.mp3` | ष | ṣha | letter ष |
| `L_938.mp3` | स | sa | letter स |
| `L_939.mp3` | ह | ha | letter ह |
| `L_933.mp3` | ळ | ḷa | letter ळ |
| `L_915-94d-937.mp3` | क्ष | ksha | letter क्ष |
| `L_91c-94d-91e.mp3` | ज्ञ | dnya | letter ज्ञ |
