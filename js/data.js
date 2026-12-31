/* PocketDither PD-1: Words, palettes, cartridges, styles and slider settings. No logic: edit freely. */

/* ================= NOTICE BOARD (edit these) ================= */
const NOTICE={id:1,text:"PD-1 has left the workshop.\nIt turns photos into dots, and you're one of the first to hold it.\n→ Load a photo. Hit RND, then SHUFFLE. Feel the click.\n→ Tap ? and touch anything to learn it.\n→ Love it? Broke it? Hit FEEDBACK.\nPress play.\n— PD-1 HQ"};
/* The FEEDBACK form. Paste the form's pre-filled link here, with the word PHONE as the phone answer:
   PD-1 swaps it for the real phone. Empty = no FEEDBACK key */
const FORM='https://docs.google.com/forms/d/e/1FAIpQLSeOiwZB-OpGSULtQ2icX9TGHS3Yzway8BiNfz7nRe_ydxR_RQ/viewform?usp=pp_url&entry.1931999107=PHONE';
const CHANGELOG=["33 dot styles in 6 groups",...(FORM?["FEEDBACK: tell us what's good and what's broken. The key is on the back"]:[]),"PD-1 on your home screen: full screen, no internet needed. How: START","SHARE LOOK: send your look as a link. It's under EXPORT","HOME 16: a cartridge that thinks it's the family computer","DEMO TAPE: six pictures to play with, and SHOW OFF","COLLAGE: up to 4 photos in one picture","LOOP: nine ways to make it move, then save a GIF or a video","SQUEEZE: nine effects you play with your fingers","7 cartridges with their own colorways","SHUFFLE with GUARD, locks, history and saved looks","PAL: save up to 12 palettes of your own","Turn PD-1 over: news, switches and the manual","TRY: eight ready-made looks, one tap each","INFO mode: touch anything to learn it","BIG: an easy-to-read mode. The switch is on the back","Undo/redo, test card, PNG export up to 4K"];

/* The web address shared links open. Fill it in once PD-1 has a home, like 'https://pocketdither.com/'.
   Empty = wherever this copy is running */
const LINK_HOME='';
/* The small ABOUT link on the back. It only shows once LINK_HOME is filled in, so it never leads nowhere */
const ABOUT='https://pocketdither.com/about';

/* ================= data ================= */
const PALS={
 'TCD':{n:'TEST CARD',c:['#111111','#2a5bd7','#555049','#e53b2c','#2fa84f','#ff8a1f','#b4aea3','#f4f2ec']},
 '1BT':{n:'1-BIT',c:['#111111','#f2efe7']},
 'PGR':{n:'POCKET GREEN',c:['#0f380f','#306230','#8bac0f','#c4d93a']},
 'CGA':{n:'CGA',c:['#000000','#55ffff','#ff55ff','#ffffff']},
 'NWS':{n:'NEWSPRINT',c:['#1b1a18','#4d4942','#8f887b','#d6cfbf','#f4efe4']},
 'ORC':{n:'ORANGE/CREAM',c:['#1e1a17','#ff5a1f','#f4ecdf']},
 'WGR':{n:'WARM GREY',c:['#2a2826','#6f6a63','#b4aea3','#ece7dd']},
 'SOR':{n:'SIGNAL ORANGE',c:['#1a1310','#8a2f12','#ff5a1f','#ffd9b8']},
 'BLP':{n:'BLUEPRINT',c:['#0b2a5b','#2f5fa8','#9ec3f0','#eaf3ff']},
 'INK':{n:'INK+PAPER',c:['#121212','#f3efe6']},
 'RBP':{n:'RED+BLACK',c:['#121212','#d93a2b','#f3efe6']},
 'BIC':{n:'BALLPOINT',c:['#1c2a8c','#f4f1ea']},
 'GRY':{n:'POCKET GREY',c:['#222222','#666666','#aaaaaa','#e6e6e6']},
 'AMH':{n:'POCKET AMBER',c:['#2b1600','#7a4400','#d98c00','#ffd27a']},
 'NEO':{n:'NEON NIGHT',c:['#0a0d14','#2a1b4d','#1fd1c1','#ff3d7f','#f4f1e8']},
 'ROT':{n:'TAPE ROT',c:['#14110e','#5a3b2e','#b07a4f','#e8d9b5']},
 'SUN':{n:'SUNSET STATIC',c:['#1a0f24','#8a2f5d','#f0683a','#ffd27a']},
 'PHO':{n:'PHOSPHOR',c:['#050805','#1f6b2d','#33ff66']},
 'AMB':{n:'AMBER CRT',c:['#0a0703','#7a4a00','#ffb000']},
 'ICE':{n:'ICE BLUE',c:['#03070d','#1b4f7a','#9fe3ff']},
 'PNK':{n:'PINK+BLUE',c:['#0a5fb4','#ff4fa3','#f7f2ea']},
 'TOR':{n:'TEAL+ORANGE',c:['#007f7a','#ff7a2f','#f7f2ea']},
 'YPU':{n:'YELLOW+PURPLE',c:['#5b2a86','#ffd400','#f7f2ea']},
 'H16':{n:'HOME 16',c:['#000000','#ffffff','#68372b','#70a4b2','#6f3d86','#588d43','#352879','#b8c76f','#6f4f25','#433900','#9a6759','#444444','#6c6c6c','#9ad284','#6c5eb5','#959595']},
 'LD8':{n:'LOUD 8',c:['#000000','#0000ff','#ff0000','#ff00ff','#00ff00','#00ffff','#ffff00','#ffffff']},
 'RUG':{n:'LIVING ROOM',c:['#1f1510','#5a3420','#b4501e','#7a7a34','#d99a2b','#2f7f7a','#e8cf9a','#fbf3df']}
};
const LIB=['1BT','PGR','CGA','NWS','ORC'];
const CARTS={
 STD:{n:'PD-1 STANDARD',d:'The original. Good at everything.',sw:['#d6d3cc','#ff5a1f','#1c1b19','#3a3835'],pk:['TCD','WGR','SOR','BLP'],look:{cat:'DIFF',algo:'ATK',pal:'TCD'},w:{DIFF:30,ORD:20,HALF:20,PAT:15,TXT:8,GLT:7}},
 ZIN:{n:'ZINE',d:'Photocopier punk. Black ink, cheap paper.',sw:['#eeebe3','#e03a2f','#121212','#1d1d1d'],pk:['INK','RBP','BIC'],look:{cat:'HALF',algo:'HDT',pal:'INK'},w:{HALF:35,PAT:30,DIFF:20,ORD:10,TXT:3,GLT:2}},
 HND:{n:'HANDHELD',d:'Pocket console from 1989.',sw:['#b8baa2','#9c2a6a','#1d2116','#9bbc0f'],pk:['PGR','GRY','AMH'],look:{cat:'ORD',algo:'B4',pal:'PGR'},w:{ORD:40,DIFF:35,HALF:10,PAT:5,TXT:5,GLT:5}},
 SIG:{n:'SIGNAL',d:'Late-night VHS. Fuzzy and glowing.',sw:['#2b2d31','#1fd1c1','#e9e7e2','#ff3d7f'],pk:['NEO','ROT','SUN'],look:{cat:'DIFF',algo:'ATK',pal:'NEO',fx:{chroma:1,scan:35}},w:{GLT:30,DIFF:25,ORD:20,HALF:10,PAT:10,TXT:5}},
 TRM:{n:'TERMINAL',d:'Green screen. Everything is text.',sw:['#161616','#33ff66','#d6f5da','#020602'],pk:['PHO','AMB','ICE'],look:{cat:'TXT',algo:'ASC',pal:'PHO'},w:{TXT:40,ORD:30,DIFF:15,GLT:10,HALF:3,PAT:2}},
 RSO:{n:'RISO',d:'Two inks, slightly off. Very art school.',sw:['#f2ccd7','#ff2e93','#0a5fb4','#f7f2ea'],pk:['PNK','TOR','YPU'],look:{cat:'HALF',algo:'HDT',pal:'PNK',fx:{grain:25}},w:{HALF:40,DIFF:25,PAT:15,ORD:10,TXT:5,GLT:5}},
 H16:{n:'HOME 16',d:'The family computer. 16 colors, chunky dots.',sw:['#cbbb9f','#4a3aa8','#352879','#a79cf0'],pk:['H16','LD8','RUG'],look:{cat:'ORD',algo:'PCH',pal:'H16',px:3},w:{ORD:40,DIFF:25,PAT:15,HALF:10,TXT:5,GLT:5}}
};
const ALG={
 DIFF:[['FS','FLOYD'],['ATK','ATKINSON'],['JJN','JARVIS'],['STK','STUCKI'],['SRA','SIERRA'],['SRL','SIERRA LITE'],['BRK','BURKES']],
 ORD:[['B2','BAYER 2'],['B4','BAYER 4'],['B8','BAYER 8'],['BN','BLUE NOISE'],['CLD','CLUSTER'],['WN','NOISE'],['TH','THRESHOLD'],['PCH','PATCHES']],
 HALF:[['HDT','DOT'],['HLN','LINE'],['HSQ','SQUARE'],['HCR','CROSS'],['HDM','DIAMOND'],['HEL','ELLIPSE']],
 PAT:[['LIN','LINES'],['XHT','X-HATCH'],['WAV','WAVE'],['RNG','RINGS'],['PNT','PAINT']],
 GLT:[['PXS','PIXEL SORT'],['RSH','ROW SHIFT'],['BIT','BIT CRUSH'],['TIL','TILES']],
 TXT:[['ASC','ASCII'],['BLK','BLOCKS'],['TXT','PDTEXT']]
};
const KER={FS:[[[1,0,7],[-1,1,3],[0,1,5],[1,1,1]],16],ATK:[[[1,0,1],[2,0,1],[-1,1,1],[0,1,1],[1,1,1],[0,2,1]],8],
 JJN:[[[1,0,7],[2,0,5],[-2,1,3],[-1,1,5],[0,1,7],[1,1,5],[2,1,3],[-2,2,1],[-1,2,3],[0,2,5],[1,2,3],[2,2,1]],48],
 STK:[[[1,0,8],[2,0,4],[-2,1,2],[-1,1,4],[0,1,8],[1,1,4],[2,1,2],[-2,2,1],[-1,2,2],[0,2,4],[1,2,2],[2,2,1]],42],
 SRA:[[[1,0,5],[2,0,3],[-2,1,2],[-1,1,4],[0,1,5],[1,1,4],[2,1,2],[-1,2,2],[0,2,3],[1,2,2]],32],
 SRL:[[[1,0,2],[-1,1,1],[0,1,1]],4],BRK:[[[1,0,8],[2,0,4],[-2,1,2],[-1,1,4],[0,1,8],[1,1,4],[2,1,2]],32]};
/* SQUEEZE pads, in order on the grid: name, what it does */
const SQZ=[['MELT','The picture runs like wet paint.'],['FLIP','Colors flip in rings.'],['CRUSH','Flat areas swell into big blocks.'],['MOIRE','Two dot screens slide over each other and shimmer.'],['MAGNET','Twists the picture around a point.'],['SPILL','The dots come loose, fall and pile up.'],['DIVE','Fall into the dots forever.'],['TEAR','Rips the picture into sliding strips.'],['GROW','Coral grows out of the picture.']];
/* LOOP: movements that run by themselves */
const AUTO=[['DRIFT','The dots swirl. The photo stays put.'],['BOIL','Wobbles like an old hand-drawn cartoon.'],['WIGGLE','Rocks side to side, like fake 3D.'],['BREATHE','The dots swell and shrink.'],['FOCUS','Goes from chunky to sharp and back.'],['CYCLE','The colors swap places.'],['TORN','Ripped into strips that slide past each other.'],['SHADOW','A light circles your photo and the shadows follow.'],['INK DROP','Ink spreads and flips the colors, then clears.']];
/* COLLAGE: name:[slider, key, slider start, about the slider, about it, about the key] */
const MIXES={PANELS:['TILT','NEW PAGE',30,'How slanted the cuts are.','A comic book page.','Another way to split the page.'],TORN:['PIECES','RIP AGAIN',25,'How many strips.','Ripped strips of each photo, side by side.','Rips the photos a new way.'],CUTOUT:['EDGE','CUT',45,'How much white paper is left around it.','Snip things out and stick them on top.','Then draw around something on the screen with your finger.'],SHADOW:['DEPTH','EDGE',50,'How much of the hidden photo shows.','One photo hides in the dark parts of the first.','Crumbly or clean edges.'],INKS:['CROOKED','RECOLOR',20,'How badly the inks line up.','Two photos, one ink each, printed on top of each other.','Other inks from your palette.']};
const MIXDOTS=[['ALGO'],['NEWSPAPER','HALF','HDT'],['SANDY','DIFF','ATK'],['ENGRAVED','PAT','XHT'],['GRID','ORD','B4'],['LINES','PAT','LIN'],['GLITCH','GLT','PXS'],['SOFT','ORD','BN'],['SQUARES','HALF','HSQ']];
/* name, width, height */
const MIXSHAPE=[['TALL 4:5',288,360],['SQUARE',320,320],['WIDE 4:3',368,276],['STORY 9:16',243,432]];
/* param: key,name,min,max,step,default,unit,[guard range] */
const PRM={DIFF:[['diffuse','DIFFUSE',0,100,1,100,'%',[70,100]]],ORD:[['thr','THRESHOLD',0,255,1,128,'',[100,160]],['pscale','PAT SCALE',1,4,1,1,'X',[1,2]]],
 HALF:[['cell','CELL SIZE',3,24,1,6,'PX',[4,9]],['angle','ANGLE',0,180,1,45,'°',[0,180]]],
 PAT:[['spacing','SPACING',3,16,1,5,'PX',[4,8]],['angle','ANGLE',0,180,1,45,'°',[0,180]],['thick','THICKNESS',10,90,1,50,'%',[30,60]]],
 GLT:[['amount','AMOUNT',0,100,1,35,'%',[10,45]],['gthr','THRESHOLD',0,100,1,50,'%',[30,70]]],TXT:[['tcell','CELL SIZE',5,20,1,8,'PX',[6,10]]]};
/* knobs that do nothing for a style, so they stay out of sight */
const NOKNOB={PNT:['angle']};
const TONE=[['px','PX SIZE',1,12,1,2,'PX',[1,4]],['bri','BRIGHT',-100,100,1,0,'',[-20,20]],['con','CONTRAST',-100,100,1,10,'',[0,40]],['gam','GAMMA',.2,3,.1,1,'',[.8,1.5]]];
const FXD=[['grain','GRAIN',0,100,1,0,'%',[0,35]],['chroma','CHROMA',0,8,1,0,'PX',[0,3]],['scan','SCAN',0,100,1,0,'%',[0,45]]];
const PM={};[...TONE,...FXD,...Object.values(PRM).flat(),['mamt','MOTION',10,100,1,55,'%',[10,100]],['mxa','AMOUNT',0,100,1,30,'%',[0,100]],['mxz','SIZE',30,300,5,100,'%',[30,300]],['int','INTENSITY',0,100,1,50,'%',[0,100]]].forEach(a=>{PM[a[0]]={k:a[0],n:a[1],min:a[2],max:a[3],st:a[4],def:a[5],u:a[6],gr:a[7]}});
const INFO={mxz:'Makes the chosen photo bigger or smaller.',mamt:'How far the AUTO movements go.',px:'How big each dot is. Bigger = more retro.',bri:'Lighter or darker.',con:'More punch between light and dark.',gam:'Lifts or sinks the in-between greys.',diffuse:'How far the dots spread. Lower = flatter and cleaner.',thr:'Moves the line between dark and light.',pscale:'Makes the grid pattern bigger.',cell:'Size of each halftone cell.',angle:'Turns the pattern.',spacing:'Space between the lines.',thick:'How thick lines get in dark areas.',amount:'How broken it gets.',gthr:'Which brightness gets glitched.',tcell:'Size of each letter.',grain:'Film grain before the dots. Adds texture.',chroma:'Splits red and blue apart, like an old TV.',scan:'Dark lines like a CRT screen.',int:'SUBTLE nudges. WILD changes everything.',
 cDIFF:'Sandy and natural dots.',cORD:'A neat little grid of dots.',cHALF:'Comic-book and newspaper dots.',cPAT:'Drawn with lines, like an old engraving.',cGLT:'Broken on purpose.',cTXT:'Your picture, made of letters.'};
const STEPS=[['00','THE MAGIC KEY → tap ?, then touch anything. PD-1 explains it while you play. Tap ? again to hide.'],['01','LOAD → put a photo in (TAPE). No photo handy? Tap one on the DEMO TAPE.'],['02','DOTS → pick how the dots look (ALGO).'],['03','TUNE → slide things until it looks cool (TONE).'],['04','CRAYONS → pick your colors (PAL).'],['05','SAVE → EXPORT, then SAVE.'],['06','OOPS → ↶ takes it back, ↷ brings it again.'],['··','In a hurry? Swap the cartridge, or RND → SHUFFLE. Instant style.']];
/* what ? says about each tab: one or two short lines. The long version is CONTROLS, in the GUIDE */
const TABI={TAPE:'Your photos live here. Join a few with COLLAGE.',ALGO:'Pick how the dots look.',TONE:'Dot size, light and dark.',PAL:'Your crayon box. Pick the colors.',FX:'Extra sauce: grain, color split, TV lines.',SQZ:'Nine pads that bend the picture. Hold one!',LOOP:'Makes the picture move. Save it as a GIF or a video.',RND:'Roll the dice for a new look.'};
/* how a screen reader says each tab. The first word matches the key */
const TABSAY={TAPE:'TAPE, your photos',ALGO:'ALGO, dot style',TONE:'TONE, light and dark',PAL:'PAL, colors',FX:'FX, effects',SQZ:'SQZ, squeeze pads',LOOP:'LOOP, motion',RND:'RND, shuffle'};
const CONTROLS=[['TAPE','Your photos live here. Tap one to work on it. LOAD picks photos. COLLAGE puts up to 4 in one picture (SHUFFLE in RND can roll all of them, or just one): tap a photo to put it in or choose it, then drag it on the screen. Pinch or slide SIZE to make it bigger or smaller. DEMO TAPE has pictures to play with, no photo needed, and SHOW OFF puts one up with a look made for it. RESET LOOK goes back to the look your cartridge came with, and keeps your photos.'],['ALGO','How the dots are arranged. DIFF = sandy. ORD = neat grid. HALF = newspaper dots. PAT = engraved lines. GLT = broken on purpose. TXT = made of letters. PARAMS are the knobs for the style you picked.'],['TONE','PX SIZE = dot size. BRIGHT = lighter or darker. CONTRAST = more punch. GAMMA = the in-between greys. INVERT = swap light and dark.'],['PAL','Your crayon box. The picture can only use these colors. FROM IMAGE steals colors from your photo. SAVE keeps your own colors under YOURS, up to 12 of them.'],['FX','Extra sauce. GRAIN happens before the dots, CHROMA and SCAN after.'],['SQZ','Squeeze the picture! Hold a pad and an effect hits. Slide up for harder, down for softer, sideways to move it. Let go and it springs back. Turn on LOCK and pads stay on when you let go. Tap a locked pad to let it go, or LET GO drops them all. Up to four can be locked at once. REC records what you play into a loop.'],['LOOP','Makes the picture move, round and round. AUTO keys move it for you: tap one, or stack a few. Or press REC and play the SQZ pads: hold a pad for most of the loop and it stays on all the way round, tap it and it hits once every lap. Then EXPORT saves a GIF or a VIDEO.'],['RND','Roll the dice. LOCK the parts you love. SUBTLE nudges, WILD goes wild. GUARD keeps results looking good. SAVE the ones you like.'],['CART','The tape in the black strip. Each cartridge changes the colors and mood, never the tools.'],['SCREEN','Hold the half-moon key to peek at the original. The corners key is big picture mode.'],['EXPORT','Makes the final picture so you can save it. While a loop plays, it also makes a GIF or a VIDEO. SHARE LOOK turns your look into a link: whoever opens it gets the same look, ready for their own photo. Your photos are never in it. Got one from someone? Paste it under GOT ONE?'],['SWITCHES','They live on the back. SOUND = the clicks. BUZZ = little shakes. INFO = touch anything to learn it. BIG = bigger words and keys, and stronger colors, so everything is easier to read.']];
const TIPS=['Faces look best with ATKINSON and a little extra CONTRAST.','Bigger PX SIZE = more retro.','Lost? SHUFFLE on SUBTLE.','Double-tap any slider to reset it.','GRAIN + 1-BIT = instant zine.','HALF · DOT at 45° = classic comic book.','PAT · X-HATCH + 1-BIT = old engraving.','TXT · PDTEXT + your name = the most you thing ever.','FROM IMAGE, then SHUFFLE with PAL locked = new looks, same colors.','GUARD off + WILD = beautiful disasters.','SQZ: use two fingers on two pads. Chaos, but tidy.','LOOP: one lap of GROW, then one lap of MAGNET on top. You are the band.','VIDEO is what most social apps want. GIF is great for chats.','Try the same photo in every cartridge. Pick your fighter.'];
/* TRY: ready-made looks. Name, what it is, then what it changes (everything else goes back to normal) */
const RECIPES=[
 ['BINARY','Your picture, written in 0 and 1.',{cat:'TXT',algo:'TXT',pal:'NEO',word:'01',tcol:'FULL',v:{px:1,tcell:8,con:25}}],
 ['COMIC BOOK','Newspaper dots at 45°.',{cat:'HALF',algo:'HDT',pal:'RBP',v:{cell:6,angle:45,con:20}}],
 ['OLD ENGRAVING','Drawn with crossed lines.',{cat:'PAT',algo:'XHT',pal:'NWS',v:{spacing:5,con:20}}],
 ['OPPOSITES','Rings where black turns white.',{cat:'DIFF',algo:'ATK',pal:'1BT',v:{px:2,con:25},sq:[{k:'FLIP',a:.75,x:.5,t:0}]}],
 ['LATE NIGHT TV','Color split and scan lines.',{cat:'DIFF',algo:'ATK',pal:'SUN',v:{px:3,chroma:3,scan:45}}],
 ['MAZE','Lines grow out of the edges.',{cat:'DIFF',algo:'ATK',pal:'1BT',v:{px:2,con:20},sq:[{k:'GROW',a:.8,x:.5,t:0}]}],
 ['CARTOON','Moves! Wobbly like hand-drawn.',{cat:'DIFF',algo:'FS',pal:'ORC',v:{px:3,con:15},mo:{on:true,len:1,auto:{BOIL:1}}}],
 ['LAVA LAMP','Moves! Dots swirl, colors swap.',{cat:'HALF',algo:'HDT',pal:'PNK',v:{px:2,cell:8},mo:{on:true,len:4,auto:{DRIFT:1,CYCLE:1}}}]
];
