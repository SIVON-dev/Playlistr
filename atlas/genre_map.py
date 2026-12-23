"""The genre map: every sub-genre name used by Discogs and Wikidata -> Playlistr's broad genres.

FAMILIES are the playlists people see. STYLES are the finer sub-genres (used by "Split"), each with the share of
every broad genre it stands for and the names it goes by in the sources.

  name | shares | other names (';' separated; 'd:' only on Discogs, 'w:' only on Wikidata)

Names are compared after norm(): lower case, no accents, '&' = 'and', '-' = ' ', a trailing 'music' dropped.
'ctx' as shares means "says nothing by itself": the album's broad Discogs genre decides.
"""
import re
import unicodedata

# id, name, emoji, clan (broad genres that belong together when a playlist would be too small)
FAMILIES = [
    ('pop', 'Pop', '✨', 'pop'),
    ('hip', 'Hip-Hop', '🎤', 'hip'),
    ('rnb', 'R&B', '🌙', 'rnb'),
    ('soul', 'Soul & Funk', '🕺', 'rnb'),
    ('rock', 'Rock', '🎸', 'rock'),
    ('alt', 'Alternative', '🎧', 'rock'),
    ('metal', 'Metal', '🤘', 'rock'),
    ('punk', 'Punk', '🧷', 'rock'),
    ('elec', 'Electronic', '🎛️', 'elec'),
    ('amb', 'Chill & Ambient', '🌊', 'elec'),
    ('cty', 'Country', '🤠', 'folk'),
    ('folk', 'Folk & Acoustic', '🌿', 'folk'),
    ('jazz', 'Jazz', '🎷', 'jazz'),
    ('blue', 'Blues', '🎺', 'jazz'),
    ('clas', 'Classical', '🎻', 'clas'),
    ('ost', 'Soundtracks', '🎬', 'clas'),
    ('lat', 'Latin', '💃', 'lat'),
    ('bra', 'Brazilian', '🌴', 'lat'),
    ('reg', 'Reggae', '🌅', 'reg'),
    ('afr', 'Afrobeats & African', '🥁', 'afr'),
    ('kpop', 'K-Pop', '💖', 'asia'),
    ('jpop', 'J-Pop', '🌸', 'asia'),
    ('cpop', 'C-Pop', '🏮', 'asia'),
    ('desi', 'Bollywood & Desi', '🪔', 'desi'),
    ('mena', 'Middle Eastern', '🌙', 'mena'),
    ('world', 'World', '🌍', 'world'),
    ('gosp', 'Christian & Gospel', '🙏', 'gosp'),
    ('kids', 'Kids', '🧸', 'kids'),
    ('talk', 'Comedy & Spoken', '🎙️', 'talk'),
    ('xmas', 'Christmas', '🎄', 'xmas'),
]
FAMILY_IDS = [f[0] for f in FAMILIES]
CLAN = {f[0]: f[3] for f in FAMILIES}

STYLES_TEXT = r'''
# --- Hip-Hop
Hip-Hop | hip 1 | hip hop; battle rap; freestyle rap; chicago hip hop; psychedelic hip hop; pinoy hip hop; chipmunk soul; rapping; hip hop culture; rap; french hip hop; german hip hop; dutch hip hop; russian hip hop; korean hip hop; japanese hip hop; canadian hip hop; australian hip hop; israeli hip hop; britcore; low bap; spaza; motswako; african hip hop; polish hip hop; italian hip hop; spanish hip hop; turkish hip hop; greek hip hop; finnish hip hop; swedish hip hop; norwegian hip hop; danish hip hop; brazilian hip hop; bosnian hip hop; czech hip hop; albanian hip hop; hungarian hip hop; romanian hip hop; ukrainian hip hop; portuguese hip hop; swiss hip hop; belgian hip hop; indian hip hop; desi hip hop; chinese hip hop; taiwanese hip hop; filipino hip hop; thai hip hop; arabic hip hop; moroccan hip hop; tunisian hip hop; algerian hip hop; egyptian hip hop; ragga hiphop; hip hop skit; music of black origin; chicano rap; new school hip hop; serbian hip hop; croatian hip hop; bulgarian hip hop; slovak hip hop; estonian hip hop; latvian hip hop; lithuanian hip hop; icelandic hip hop; irish hip hop; scottish hip hop; new zealand hip hop; nigerian hip hop; south african hip hop; kenyan hip hop; ghanaian hip hop; senegalese hip hop; iranian hip hop; persian hip hop; pakistani hip hop; bangladeshi hip hop; vietnamese hip hop; indonesian hip hop; malaysian hip hop; urban
Trap | hip 1 | atlanta hip hop; mumble rap; soundcloud rap; rage; plugg; pluggnb; trap; rage rap; w:trap
Drill | hip 1 | uk drill; brooklyn drill; chicago drill; new york drill; bronx drill; jersey drill; bouyon drill
Boom Bap | hip 1 | golden age hip hop; east coast hip hop; old school hip hop; hardcore hip hop; new york hip hop; latin rap; memphis hip hop; griselda
Gangsta Rap | hip 1 | gangsta; thug rap; g funk; west coast hip hop; mafioso rap; dirty rap; gangsta rap; gangster rap; hyphy; snap; chopper; hardcore rap
Southern Hip-Hop | hip 1 | southern hip hop; dirty south; crunk; bounce; screw; memphis rap; bayou funk; midwest hip hop; crunk and b; chopped and screwed; houston hip hop; miami hip hop; crunkcore
Alternative Hip-Hop | hip 1 | conscious; conscious hip hop; political hip hop; progressive rap; abstract hip hop; underground hip hop; experimental hip hop; jazzy hip hop; jazz rap; industrial hip hop; psychedelic rap; alternative hip hop; hipster hop; indie hip hop; art rap; left field hip hop; backpack rap; country rap; frat rap; acoustic hip hop
Cloud Rap | hip 1 | cloud rap
Emo Rap | hip .85, alt .15 | emo rap; punk rap; sad rap; emo trap
Trap Metal | hip .6, metal .4 | trap metal; trap punk; industrial trap
Pop Rap | hip .8, pop .2 | pop rap; hip pop; party rap; melodic rap; pop urbaine; hip hop pop
Grime | hip .9, elec .1 | grime; uk rap; british hip hop; road rap; uk hip hop
Horrorcore | hip 1 | horrorcore; hardcore rap horror
Comedy Hip-Hop | hip .75, talk .25 | comedy hip hop; nerdcore; parody rap
Turntablism | hip .8, elec .2 | turntablism; dj battle tool; beatbox; beatboxing; scratching
Phonk | elec .6, hip .4 | phonk; drift phonk; brazilian phonk
Christian Hip-Hop | hip .75, gosp .25 | christian hip hop; gospel hip hop; christian rap
Latin Hip-Hop | hip .65, lat .35 | latin hip hop; mexican hip hop; cuban hip hop; argentine hip hop; chilean hip hop; puerto rican hip hop
Afroswing | hip .5, afr .5 | afroswing; hiplife; afro trap; bongo flava; afro fusion rap; azonto
# --- R&B, soul, funk
R&B | rnb 1 | contemporary r and b; rnb swing; urban contemporary; latin r and b; french contemporary r and b; quiet storm; r and b; urban contemporary r and b; hip hop soul; trap soul; k r and b; uk r and b; bedroom r and b
Alternative R&B | rnb .85, alt .15 | alternative r and b; pbr and b; indie r and b
New Jack Swing | rnb 1 | new jack swing; swingbeat
Neo Soul | rnb .65, soul .35 | neo soul; uk street soul; progressive soul; nu soul
Rhythm & Blues | soul .6, blue .25, rock .15 | d:rhythm and blues
Classic R&B | rnb .55, soul .4, blue .05 | w:rhythm and blues
Soul | soul 1 | soul; southern soul; philadelphia soul; pop soul; psychedelic soul; motown sound; motown; northern soul; memphis soul; chicago soul; smooth soul; deep soul; country soul; british soul; sweet soul; modern soul; latin soul; afro american; african american
Funk | soul 1 | funk; psychedelic funk; avant funk; p funk; minneapolis sound; go go; free funk; g funk soul; deep funk; synth funk; electro funk; swamp funk; new orleans r and b; funk soul
Disco | soul .55, pop .25, elec .2 | disco; euro disco; eurodisco; post disco; disco pop; disco funk; orchestral disco; latin disco
Boogie | soul .8, elec .2 | boogie; d:boogie
Doo-Wop | soul .55, rock .25, pop .2 | doo wop; barbershop; girl group; brill building; beach
Blue-Eyed Soul | soul .5, pop .4, rock .1 | blue eyed soul
Soul Blues | soul .5, blue .5 | soul blues
# --- Rock
Rock | rock 1 | rock; pop metal; frat rock; bard rock; breton rock; catalan rock; slow rock; bygderock; russian rock; french rock; german rock; finnish rock; israeli rock; hungarian rock; polish rock; italian rock; swedish rock; spanish rock; ukrainian rock; belarusian rock; czech rock; turkish rock; greek rock; australian rock; canadian rock; british rock; american rock; chinese rock; indonesian rock; pinoy rock; thai rock; romanian rock; serbian rock; croatian rock; yugoslav rock; bosnian rock; macedonian rock; slovenian rock; bulgarian rock; danish rock; norwegian rock; dutch rock; swiss rock; austrian rock; portuguese rock; estonian rock; latvian rock; lithuanian rock; icelandic rock; armenian rock; georgian rock; iranian rock; persian rock; arabic rock; indian rock; pakistani rock; bangla rock; african rock; instrumental rock; jam band; rock opera; tropical rock; ostrock; progg; deutschrock; proto punk; garage rock psych; pub rock; swamp rock; heartland rock; roots rock; australian pub rock; bogan rock; rock fusion; electric folk rock; shock rock; dark rock; raga rock; western european rock; jam rock; samurai rock; chicano rock; kraut; wizard rock
Classic Rock | rock 1 | classic rock; arena rock; album oriented rock; aor; boogie rock; british invasion; beat; d:beat; rock music classic; 60s rock; british rhythm and blues; freakbeat; mod revival; mod
Rock & Roll | rock 1 | rock and roll; rockabilly; twist; skiffle; neo rockabilly; psychobilly; teddy boy; british rock and roll; rock n roll; surf; surf rock; hot rod; instrumental surf; horror rock; hillbilly boogie
Hard Rock | rock .85, metal .15 | hard rock; acid rock; heavy psych; sleaze rock; glam punk
Glam Rock | rock .9, pop .1 | glam rock; glam; glitter rock
Glam Metal | metal .5, rock .5 | glam metal; hair metal; sleaze metal
Soft Rock | rock .55, pop .45 | soft rock; yacht rock; piano rock; soft rock pop; west coast; acoustic rock; adult oriented rock; middle of the road; adult contemporary; mainstream rock
Pop Rock | pop .5, rock .5 | pop rock; pop/rock; teen rock; power ballad; rock ballad; dance rock; disco rock; rock pop; french pop rock; latin pop rock; manila sound
Power Pop | rock .5, alt .35, pop .15 | power pop
Folk Rock | rock .5, folk .5 | folk rock; celtic rock; medieval rock; british folk rock; folk rock music; medieval folk rock; viking rock; rock music of brittany
Country Rock | cty .5, rock .5 | country rock; southern gothic; cosmic american; country rock music; heartland country
Southern Rock | rock .8, cty .2 | southern rock; swamp pop; red dirt
Blues Rock | rock .7, blue .3 | blues rock; punk blues; boogie rock blues; british blues; garage blues; texas blues rock
Psychedelic Rock | rock .7, alt .3 | psychedelic rock; space rock; psychedelic; psychedelia; zamrock; anatolian rock; acid folk; stoner psych; occult rock; d:psychedelic
Progressive Rock | rock 1 | prog rock; progressive rock; symphonic rock; neo prog; canterbury scene; rock progressivo italiano; progressive; crossover prog; eclectic prog; rio; rock in opposition; zeuhl; progressive music; avant prog; progressive pop
Krautrock | rock .6, elec .25, alt .15 | krautrock; kosmische; kosmische musik
Art Rock | rock .55, alt .45 | art rock; experimental rock; avant garde rock; avant rock; baroque rock; cabaret rock; chamber rock
Garage Rock | rock .5, alt .4, punk .1 | garage rock; garage rock revival; garage; surf punk; garage psych
Funk Rock | rock .7, soul .15, alt .15 | funk rock
Latin Rock | rock .7, lat .3 | latin rock; rock en espanol; mexican rock; argentine rock; rock nacional; chilean rock; latin alternative; colombian rock; spanish language rock; rock urbano; peruvian rock; uruguayan rock; andalusian rock; cuban rock; rock urbano mexicano
Stoner Rock | rock .5, metal .5 | stoner rock; desert rock
Rap Rock | rock .5, hip .3, metal .2 | rap rock; rapcore; funk rap rock
Christian Rock | gosp .5, rock .35, alt .15 | christian rock; christian alternative rock; christian punk; ukrainian christian rock
Reggae Rock | reg .6, rock .4 | reggae rock; reggae punk
# --- Alternative and indie
Alternative Rock | alt .75, rock .25 | alternative rock; alternative; alternative music; college rock; modern rock; post grunge alternative; indie; dunedin sound; madchester; baggy; paisley underground; comedy rock alt; rock alternativo
Indie Rock | alt 1 | indie rock; slacker rock; bubblegrunge; independent; indie; post punk revival; jangle pop; indie surf; new weird america; math pop; geek rock; indie sleaze; baroque indie; indie; landfill indie
Indie Pop | alt .85, pop .15 | indie pop; bedroom pop; twee pop; chamber pop; c86; indie pop music; tontipop; lo fi pop; sadcore pop; french indie pop
Art Pop | alt .5, pop .5 | alt pop; alternative pop; art pop; avant pop; experimental pop; dark pop; baroque pop; orchestral pop; psychedelic pop; sunshine pop; progressive pop alt; left field pop; space age pop alt; neo psychedelic pop; hypnagogic pop; outsider; glitch pop; wonky pop; ambient pop
Grunge | alt .6, rock .4 | grunge; seattle sound
Post-Grunge | rock .6, alt .4 | post grunge
Britpop | alt .7, rock .3 | britpop; post britpop; cool britannia
Shoegaze | alt 1 | shoegaze; shoegazing; noise pop; nu gaze; dream pop; ethereal; ethereal wave; heavenly voices; doomgaze; blackgaze soft
Post-Punk | alt .8, punk .2 | post punk; art punk; coldwave; cold wave; minimal wave; batcave; positive punk; new romantic alt; russian post punk; dance punk; punk funk; mutant disco
Goth & Darkwave | alt .8, elec .1, rock .1 | goth rock; gothic rock; darkwave; dark wave; deathrock; death rock; neoclassical dark wave; dark cabaret; gothic; gothabilly; cabaret noir
New Wave | alt .4, pop .4, rock .2 | new wave; sophisti pop; neue deutsche welle; ndw; new romantic; new pop; synth rock; new wave of new wave; new wave music; mod new wave
Neo-Psychedelia | alt .85, rock .15 | neo psychedelia; acid rock revival; psych pop
Post-Rock | alt .9, amb .1 | post rock; math rock; crescendocore; instrumental post rock; drone rock; post rock music
Slowcore | alt 1 | slowcore; sadcore; emo slowcore
Noise Rock | alt .8, punk .2 | noise rock; no wave; brutal prog; art noise; japanoise rock
Lo-Fi Indie | alt 1 | lo fi; lo fi music; diy; antifolk; anti folk
Indietronica | alt .6, elec .4 | indietronica; alternative dance; electronic rock; electronicore light; new rave; indie dance; indie electronic; electro rock; digital rock; synthpunk; synth punk; electropunk; bloghouse
Chillwave | alt .5, elec .3, amb .2 | chillwave; chillgaze
# --- Punk, emo, hardcore
Punk | punk 1 | punk; punk rock; street punk; oi; anarcho punk; garage punk; german punk; queercore; riot grrrl; cowpunk; deutschpunk; horror punk; punk music; peace punk; uk 82; pub punk; basque radical rock; finnish punk; swedish punk; russian punk; polish punk; spanish punk; brazilian punk; japanese punk; gypsy punk; celtic punk; folk punk; trallpunk; nazi punk; rock against communism; afro punk; chicano punk; punk n roll; hatecore
Pop Punk | punk .7, alt .15, rock .15 | pop punk; skate punk; emo pop; easycore; neon pop; melodic punk; californian punk
Hardcore Punk | punk 1 | w:hardcore; hardcore punk; melodic hardcore; power violence; powerviolence; crust; crust punk; d beat; street hardcore; thrashcore; beatdown; beatdown hardcore; new york hardcore; straight edge; youth crew; anarcho; tough guy; grindcore punk; fastcore; nardcore
Post-Hardcore | punk .6, alt .2, metal .2 | post hardcore; screamo; swancore; emoviolence; skramz; electronicore; nintendocore
Emo | punk .6, alt .4 | emo; midwest emo; emocore; emotional hardcore; emo revival
Ska Punk | punk .65, reg .35 | ska punk; skacore; ska core; ska rock; third wave ska; crack rock steady
# --- Metal
Heavy Metal | metal 1 | heavy metal; traditional heavy metal; metal; speed metal; nwobhm; new wave of british heavy metal; christian metal; doom; proto metal; extreme metal; neo classical metal; avant garde metal; pirate metal; industrial death metal; dark metal; pagan metal; southern metal; crossover metal; metal opera; epic metal; true metal; celtic metal; latin metal; oriental metal; kawaii metal; unblack metal; melodic metal; jazz metal; christian heavy metal; nu gothic; war metal; national socialist black metal; mittelalter metal; medieval metal; heavy hardcore; psychedelic metal
Thrash Metal | metal 1 | thrash; thrash metal; crossover thrash; blackened thrash metal; bay area thrash metal; groove metal; teutonic thrash metal; technical thrash metal; neo thrash; post thrash; thrash punk
Death Metal | metal 1 | death metal; melodic death metal; technical death metal; brutal death metal; blackened death metal; deathgrind; death n roll; old school death metal; slam death metal; progressive death metal; symphonic death metal; swedish death metal; florida death metal; goregrind; pornogrind; grindcore; technical; slam; blackened melodic death metal; death doom
Black Metal | metal 1 | black metal; atmospheric black metal; depressive black metal; symphonic black metal; melodic black metal; viking metal; post black metal; blackgaze; raw black metal; black n roll; ambient black metal; depressive suicidal black metal; pagan black metal; second wave of black metal
Doom & Sludge | metal 1 | doom metal; sludge metal; stoner metal; funeral doom metal; drone metal; epic doom metal; post metal; gothic doom metal; atmospheric sludge metal; atmospheric doom; doomcore metal; sludge
Power & Symphonic Metal | metal 1 | power metal; symphonic metal; folk metal; symphonic power metal; progressive power metal; opera metal; gothic metal; symphonic gothic metal; operatic metal; dragon metal
Progressive Metal | metal 1 | progressive metal; djent; mathcore; math metal; technical metal; prog metal
Metalcore | metal .9, punk .1 | metalcore; melodic metalcore; deathcore; progressive metalcore; electronicore metal; nu metalcore; metallic hardcore; blackened deathcore; christian metalcore; trancecore metal
Nu Metal | metal .7, rock .3 | nu metal; rap metal; funk metal; alternative metal; nu metal revival; neo metal; alternative heavy metal
Industrial Metal | metal .75, elec .25 | industrial metal; neue deutsche harte; cyber metal; electro metal; coldwave metal
# --- Electronic
Electronic | elec 1 | electronic; electronica; edm; electronic dance; dance; club dance; electro; rave; party; d:dance; electroacoustic dance; edm music; electro hop; electronic rock dance; techno rave; bubbling; funkot; hard beat; hyper techno; mashup; mash up; schaffel; livetronica; electronic body; electro techno; dance floor; electro pop dance; computer; synthesizer
House | elec 1 | house; future bounce; future rave; french electro; funky house; garage house; acid house; chicago house; italo house; french house; tribal house; bass house; future house; vocal house; soulful house; disco house; diva house; jackin house; latin house; ghetto house; hip hop house; microhouse; outsider house; lo fi house; filter house; piano house; slap house; stutter house; ambient house; uk funky; balearic; balearic beat; jazz house; fidget house; dutch house; electro house; big room house; big room; complextro; jungle terror; french touch; deep tech; melbourne bounce; hard house; funky techno house; new beat house; g house; w:house; rally house; brazilian bass; soulful garage; space disco house
Deep House | elec 1 | deep house; organic house; melodic house; lounge house
Tech House | elec 1 | tech house; minimal tech house
Progressive House | elec 1 | progressive house; melodic techno house; festival progressive house; progressive electronic house
Tropical House | elec .7, pop .3 | tropical house; trop house
Afro House | elec .75, afr .25 | afro house; afro tech; deep afro house; 3 step
Techno | elec 1 | techno; minimal techno; hard techno; melodic techno; acid techno; detroit techno; deep techno; dub techno; tech trance; ambient techno; industrial techno; schranz; bleep; bleep techno; minimal; acid; hardgroove; peak time techno; birmingham sound; tribal; freetekno; hardtek; free tekno; tekno; wonky techno; neo trance techno; ghettotech; berlin school techno; intelligent techno; tek; bouncy techno; acidcore; tribe; frenchcore light; raggatek; techno music
Trance | elec 1 | trance; psy trance; psychedelic trance; goa trance; hard trance; progressive trance; vocal trance; uplifting trance; dream trance; dream house; acid trance; tech trance; neo trance; full on; suomisaundi; psybient trance; euro trance; hands up; balearic trance; progressive psytrance; dark psytrance; trance fusion; anthem trance; hypnotic trance
Drum & Bass | elec 1 | drum n bass; drum and bass; jungle; liquid funk; neurofunk; halftime; drumstep; drill and bass; jump up; techstep; darkstep; ragga jungle; breakbeat hardcore; darkcore; drumfunk; intelligent drum and bass; atmospheric drum and bass; jazzstep; liquid drum and bass; oldschool jungle; sambass
Dubstep & Bass | elec 1 | dubstep; brostep; riddim; bass music; uk bass; future bass; edm trap; trap edm; melodic dubstep; post dubstep; kawaii future bass; color bass; wave; hardwave; witch house; future garage; glitch hop; wonky; neurohop; midtempo bass; purple sound; hybrid trap; skweee; deconstructed club; halftime bass; bass; festival trap; chillstep; bassline; speed garage bass; bass drop
UK Garage | elec 1 | uk garage; speed garage; 2 step garage; 2 step; bassline house; breakstep; 4x4 garage; organ house; w:garage music
Breakbeat | elec 1 | breakbeat; breaks; big beat; progressive breaks; nu skool breaks; florida breaks; broken beat; broken; acid breaks; baltimore club; jersey club; footwork; juke; chicago juke; miami bass; electro breaks; bouncy; philly club; breakbeat electro; chemical breaks
Hardstyle & Hardcore | elec 1 | hardstyle; gabber; happy hardcore; speedcore; terrorcore; jumpstyle; makina; doomcore; frenchcore; uk hardcore; hardcore techno; hard dance; rawstyle; mainstream hardcore; early hardcore; hardcore edm; j core; noisecore; breakcore; bouncy hardcore; donk; nerdcore techno; freeform hardcore; hardcore breaks; trancecore; crossbreed; industrial hardcore; euphoric hardstyle; darkpsy; digital hardcore; lento violento; uptempo hardcore; lolicore; raggacore; hard nrg; bubblegum dance hardcore
Eurodance | elec .6, pop .4 | eurodance; euro house; eurohouse; italodance; italo dance; hi nrg; eurobeat; bubblegum dance; euro dance; techno pop dance; commercial dance; euro pop dance; hyper eurodance; russian dance; dance electronic; vocal dance; latin dance electronic
Hip House | elec .6, hip .4 | hip house; ghetto tech; booty bass; booty; ghetto; twerk
Italo-Disco | elec .5, pop .5 | italo disco; space disco; spacesynth; hi nrg disco; electro disco; new italo disco
Nu-Disco | elec .65, soul .35 | nu disco; future funk; funktronica; electro funk nu; french disco
Electropop | pop .6, elec .4 | electropop; dance pop; electronic pop; techno pop; w:dance pop; synth driven pop; electro pop; pop edm; club pop; pop dance; dance pop music; electro r and b
Synth-Pop | pop .4, elec .3, alt .3 | synth pop; synthpop; futurepop; future pop; bitpop; minimal synth; electronic new wave
Electroclash | elec .7, alt .3 | electroclash; electro punk; nu electro
Hyperpop | pop .5, elec .5 | hyperpop; pc; bubblegum bass; digicore; glitchcore; dariacore; robloxcore; bubblegum bass music; nightcore; deconstructed pop; krushclub; sigilkore
Synthwave | elec .8, alt .2 | synthwave; retrowave; outrun; darksynth; vaporwave; future funk vapor; mallsoft; hardvapour; vapor; dreamwave; sovietwave; popwave
IDM & Experimental | elec .9, amb .1 | idm; intelligent dance; glitch; leftfield; abstract; experimental electronic; electroacoustic; musique concrete; plunderphonics; sound collage; tape; clicks and cuts; braindance; modular; modular synth; progressive electronic; electronic experimental; live coding; hauntology; lowercase; noise electronic; computer music; cut up dj; illbient; sound art; dark jazz electronic; avant garde electronic; neo kyma
Industrial & EBM | elec .6, alt .25, metal .15 | industrial; ebm; electronic body music; electro industrial; aggrotech; dark electro; power electronics; rhythmic noise; harsh noise wall; noise; harsh noise; death industrial; martial industrial; power noise; industrial rock; post industrial; new beat; cyberpunk; industrial dance; noise music; terror ebm; hellektro; martial; japanoise; harsh ebm; industrial electronic
Chiptune | elec .6, ost .4 | chiptune; bitcore; 8 bit; game boy; sega; nintendo
Electro Swing | elec .7, jazz .3 | electro swing
Moombahton | elec .65, lat .35 | moombahton; moombahcore; guaracha edm; tribal guarachero; electro latino; electrocumbia; digital cumbia; electronic cumbia; neo cumbia; 3ball
Freestyle | elec .5, pop .5 | freestyle; latin freestyle
Folktronica | elec .4, folk .4, alt .2 | folktronica; livetronica folk; ethnotronica; ethnic electronic; organic electronica
# --- Chill and ambient
Ambient | amb 1 | ambient; dark ambient; drone; space ambient; psybient; psychill; berlin school; ambient dub; ritual ambient; isolationism; black ambient; space; tribal ambient; dungeon synth; comfy synth; winter synth; fantasy synth; atmospheric; atmosphere; ambient electronic; drone ambient; drone doom ambient; microsound; ambient drone; ambient americana; slowed and reverb; deep listening; nordic ambient
Downtempo | amb .75, elec .25 | downtempo; chill out; chillout; chillout electronic; chill; chill house; buddha bar; psydub; organic downtempo; trip hop light; ethnic chill; ambient trance; cafe del mar
Trip Hop | amb .4, elec .3, alt .3 | trip hop; bristol sound; bristol underground scene
New Age | amb 1 | new age; meditation; healing; nature sounds; field recording; field recordings; relaxation; therapy; yoga; mantra; white noise; sleep; asmr; celtic new age; new acoustic; spa; soundscape; sound effects; special effects; sound healing; binaural beats
Lo-Fi Beats | amb .6, hip .4 | lofi hip hop; lo fi hip hop; chillhop; lofi; lo fi beats; instrumental hip hop; chill beats; beat; beats; jazzhop; lofi beats
Lounge | amb .4, jazz .3, pop .3 | lounge; exotica; space age; space age pop; mood; background; elevator; muzak; cocktail; d:lounge; bachelor pad
# --- Country, folk, singer-songwriter
Country | cty 1 | country; honky tonk; outlaw country; nashville sound; bakersfield sound; hillbilly; western; western swing; neotraditional country; progressive country; truck driving country; texas country; classic country; country gospel secular; australian country; canadian country; countrypolitan; urban cowboy; w:western music; country blues country; bro country; country and western; red dirt country; christian country; traditional country; contemporary country; new country; country boogie; cowboy; country yodeling; tex mex country
Country Pop | cty .75, pop .25 | country pop; pop country; country soul pop; country trap
Americana | cty .5, folk .5 | americana; alternative country; alt country; gothic country; country folk; insurgent country; old time; appalachian; appalachian music; jug band; american roots; roots; american primitive guitar; cajun; zydeco; bluegrass; progressive bluegrass; newgrass; bluegrass gospel; tennessee; string band
Folk | folk 1 | folk; alternative folk; neopagan; contemporary folk; american folk; protest song; protest songs; political; british folk; english folk; progressive folk; traditional folk; folk revival; urban folk; american folk music revival; music of the united states; psychedelic folk; freak folk; acid folk psych; w:traditional folk music; medieval folk; neofolk; neo folk; sea shanty; sea shanties; filk; folk baroque; folk noir; dark folk; free folk; new weird folk; pagan folk; mouth music; skald; murder ballad; campfire; work song; anti war song; folk song; popular folk; old time music; australian folk; canadian folk; quebecois; traditional quebecois
Singer-Songwriter | folk .7, pop .3 | singer songwriter; acoustic; acoustic music; singer/songwriter; liedermacher; bard song; author song; cantautor; cantautori; troubadour; d:acoustic; sung poetry; poetry song; poezja spiewana; kleinkunst; canzone d autore; dutch singer songwriter; vispop; visa; swedish ballad tradition; trova; nova canco; coffeehouse; soft acoustic; acoustic cover
Indie Folk | folk .55, alt .45 | indie folk; chamber folk; stomp and holler; stomp clap hey; lo fi folk; folk indie; new folk; nu folk
Folk Pop | folk .5, pop .5 | folk pop; acoustic pop; celtic pop; ethnic pop; ethno pop; folk pop music
Celtic | folk .75, world .25 | celtic; celtic music; irish folk; scottish folk; irish traditional; irish rebel; celtic fusion; celtic folk; breton; music of brittany; music of ireland; music of scotland; pipe and drum; piobaireachd; sean nos; bagpipe; welsh folk; manx; ceilidh; breton song; gaelic; scottish; irish
# --- Jazz and blues
Jazz | jazz 1 | jazz; contemporary jazz; jazz music; modal; modal jazz; chamber jazz; ecm style jazz; european jazz; third stream; spiritual jazz; mainstream jazz; jazz poetry; ethio jazz; dark jazz; doom jazz; cape jazz; m base; straight ahead jazz; modern jazz; modern creative; crossover jazz; world fusion jazz; indo jazz; folk jazz; punk jazz; jazzcore; nordic jazz; jazzdance; british jazz; french jazz; soprano jazz; ethno jazz; jazz trio; jazz guitar; jazz piano; jazz blues; west coast jazz; orchestral jazz; japanese jazz; polish jazz; avant garde jazz; free improvisation; free jazz; improvised; improvisation; improvised music; loft jazz; experimental jazz; free improvised
Swing & Big Band | jazz 1 | swing; big band; dixieland; ragtime; dixieland jazz; traditional jazz; stride; stride piano; gypsy jazz; jazz manouche; hot jazz; new orleans jazz; jump; continental jazz; swing music; electro swing jazz; swing revival; kansas city jazz; sweet jazz; early jazz; trad jazz; foxtrot; charleston; novelty piano; ballroom; dance band; british dance band; w:swing
Bebop & Hard Bop | jazz 1 | bop; bebop; hard bop; post bop; cool jazz; neo bop; neo bop jazz
Vocal Jazz | jazz .65, pop .35 | vocal jazz; traditional pop; crooner; torch song; torch; great american songbook; adult standards; standards; vocal pop; cabaret; jazz pop; jazz vocals; tin pan alley; show jazz; music hall; vaudeville; cabaret song
Fusion | jazz .85, rock .15 | fusion; jazz fusion; jazz rock; jazz rock fusion; d:fusion; progressive jazz; prog jazz
Smooth Jazz | jazz .9, rnb .1 | smooth jazz; contemporary smooth jazz
Soul Jazz | jazz .7, soul .3 | soul jazz; jazz funk; boogaloo jazz; organ jazz; organ trio; jazz soul
Acid & Nu Jazz | jazz .5, elec .3, soul .2 | acid jazz; future jazz; nu jazz; jazz hop; jazztronica; electro jazz; jazz electronic; dancefloor jazz; nu jazz music; downtempo jazz; broken jazz
Latin Jazz | jazz .7, lat .3 | latin jazz; afro cuban jazz; cubop; bossa jazz; samba jazz
Easy Listening | pop .4, jazz .35, clas .25 | easy listening; light; light music; mood music; beautiful; instrumental pop; popular standards; orchestral easy listening; orquesta; beguine; organ; hammond
Blues | blue 1 | blues; chicago blues; delta blues; country blues; electric blues; modern electric blues; piano blues; texas blues; harmonica blues; jump blues; louisiana blues; memphis blues; east coast blues; piedmont blues; acoustic blues; hill country blues; swamp blues; west coast blues; classic female blues; boogie woogie; contemporary blues; blues gospel; vaudeville blues; dirty blues; urban blues; hokum; desert blues us; talking blues; gospel blues; new orleans blues; detroit blues; blues music; jazz blues classic; british blues acoustic
# --- Classical and screen
Classical | clas 1 | classical; w:art music; western classical; classical music era; orchestral; orchestra; symphonic; symphonic music; academic; new classical; string quartet; instrumental classical; solo; suite; serenade; divertimento; march; marches; military; brass band; brass and military; wind ensemble; concert band; woodwind instrument; brass instrument; percussion ensemble; symphonic poem; tone poem; program; program music; overture; prelude; nocturne; etude; rhapsody; capriccio; fantasia; theme with variations; ballet; dances; waltz; classical guitar; marimba; harpsichord; keyboard; string instrument; string ensemble; national anthem; anthem; march music; military march; percussion; wind band; russian classical; turkish classical western; neue musik; w:music; military music; fanfare
Baroque & Early | clas 1 | baroque; baroque music; renaissance; medieval; early; early music; madrigal; motet; cantata; oratorio; concerto grosso; ars nova; ars antiqua; style galant; gregorian chant; plainchant; polyphony; medieval music; renaissance music; choral baroque; formes fixes; opera seria; galant
Romantic & Orchestral | clas 1 | romantic; d:romantic; romantic music; late romantic; neo romantic; symphony; concerto; sonata; impressionist; impressionist music; impressionism in music; post romanticism; piano; d:piano; piano solo; chamber; chamber music; expressionist; verismo; nationalism; musical nationalism; neo classicism; neoclassicism
Opera & Choral | clas 1 | opera; choral; choir; operetta; zarzuela; lied; art song; mass; requiem; bel canto; grand opera; singspiel; opera buffa; te deum; magnificat; passion; opera comique; opera music; choir music; aria; vocal classical; w:operetta; choral music; sacred; liturgical; sacred music; liturgical music; church; church music; a cappella classical; religious classical; anglican church music; hymn classical; spieloper; chamber opera; oratorio modern
Modern Classical | clas .85, amb .15 | contemporary classical; modern classical; neo classical; neoclassical; neoclassical music; 20th century classical; 21st century classical; minimalism; minimalist; minimal music; post modern; post minimalism; serial; twelve tone; twelve tone technique; spectralism; spectral music; atonal; aleatoric; microtonal; new simplicity; avant garde classical; new; post classical; indie classical; ambient classical; holy minimalism; compositional; cinematic classical; contemporary; d:contemporary; modern; d:modern; classical contemporary; avantgarde; avant garde; avant garde music; experimental; experimental music; sound poetry; futurism; performance art; process music; piano new age
Classical Crossover | clas .6, pop .4 | classical crossover; operatic pop; crossover; popera; symphonic pop; w:crossover music
Soundtrack | ost 1 | soundtrack; score; film score; w:film; television score; stage and screen; theme; theme music; tv; trailer; epic; epic music; production; library; library music; incidental; incidental music; w:soundtracks; underscore; television; theme song; film; drama film; film soundtrack; movie effects; original soundtrack; background score; w:score; cinematic; cinema music; television theme; drama television series; w:drama film; comedy film; romance film; action film; fantasy film; science fiction film; adventure film; thriller film; horror film; crime film; mystery film; family film; documentary film; animated film; biographical film; war film; western film; w:musical; comedy drama; space western
Video Game Music | ost .9, elec .1 | video game; video game music; vgm; game; bemani; rhythm game; otacore
Musicals | ost 1 | musical; musicals; musical theater; musical theatre; musical film; musical play; show tune; show tunes; broadway; w:musical film; west end; rock musical; stage; theatre; jukebox musical; revue; sung through musical; musical comedy; disney; theatre music; cast recording
# --- Latin and Brazilian
Latin | lat 1 | latin; latin music; of latin america; music of latin america; tropical; tropical music; latin urban; latin ballad; latin dance; caribbean; cuban; cubano; puerto rican; dominican; latin alternative pop; guajira; musica tropical; chicha; peruvian cumbia; d:tropical; latin christian; champeta; mexican; venezuelan; colombian; w:latin; plena; bomba; jibaro; musica jibara; aguinaldo latin; joropo; llanera; pasillo; bambuco; currulao; porro; mapale; gaita; gaita zuliana; punta; merecumbe; latin music
Latin Pop | lat .85, pop .15 | latin pop; mexican pop; spanish pop; pop latino; balada; romantic latin ballad; latin ballad pop; argentine pop; colombian pop; chilean pop; puerto rican pop; venezuelan pop; cuban pop; tropipop; electropop latino; balada romantica; cumbia pop; tejano pop; flamenco pop
Reggaeton | lat 1 | reggaeton; urbano; urbano music; musica urbana; latin urban music; dembow; dominican dembow; cubaton; neoperreo; perreo; reggaeton flow; electro reggaeton; romantiqueo; rkt; turreo; bachaton; reparto; cumbiaton; urbano latino; latin trap pop; argentine cumbia rkt
Latin Trap | lat .75, hip .25 | latin trap; trap latino; argentine trap; spanish trap; chilean trap
Salsa | lat 1 | salsa; timba; salsa romantica; son montuno; son cubano; son; mambo; rumba; guaracha; guaguanco; pachanga; charanga; descarga; cha cha; cha cha cha; danzon; boogaloo; bolero son; sonero; salsa dura; changui; latin soul boogaloo; conga; trova cubana; afro cuban; compas direct latin; cuatro; rumba catalana latin; danzon mambo; montuno; bugalu
Bachata & Merengue | lat 1 | bachata; merengue; merengue tipico; merenhouse; bachata urbana; tradicional bachata; merengue urbano; ripsaw
Cumbia & Vallenato | lat 1 | cumbia; argentine cumbia; vallenato; cumbia villera; cumbia sonidera; mexican cumbia; tecnocumbia; cumbia mexicana; colombian cumbia; cumbia sureña; cumbia santafesina; cuarteto; cumbia 420
Regional Mexican | lat 1 | regional mexican; ranchera; norteno; mariachi; corrido; corridos; banda; banda music; tejano; tejano music; conjunto; corridos tumbados; sierreno; sierrena; duranguense; grupera; grupero; son jarocho; son huasteco; mexican folk; norteno sax; texas mexican; narcocorrido; w:regional mexican music; mexican son; musica mexicana; tierra caliente; trap corrido; corrido belico; huapango; tex mex; jarabe; mexican traditional
Bolero & Trova | lat 1 | bolero; nueva cancion; nueva trova; copla; nueva cancion chilena; cancion; cantautor latino; cancion melodica; filin; latin folk; musica criolla; criolla; zamba; chacarera; milonga; chamame; candombe; andean; andean music; huayno; folklore argentino; quechua; payada; vals criollo; argentine folk; chilean folk; cueca; folklore; musica andina; caporales; saya; sanjuanito; tinku; pasodoble; cuplé; cuple; guarania; polca; paraguayan polka; galopa
Tango | lat 1 | tango; argentine tango; nuevo tango; finnish tango; tango nuevo; electrotango; neotango
Flamenco | lat .55, world .45 | flamenco; new flamenco; rumba flamenca; nuevo flamenco; flamenco rumba; sevillanas; rumba catalana; cante flamenco; copla andaluza
Brazilian | bra 1 | tecno brega; electronic forro; pagode baiano; brega funk; mpb; musica popular brasileira; samba; pagode; sertanejo; forro; axe; baiao; choro; frevo; samba cancao; lambada; brega; music of brazil; brazilian; brazilian rock; tropicalia; sertanejo universitario; samba rock; samba reggae; partido alto; manguebeat; arrocha; piseiro; sertanejo raiz; caipira; musica caipira; batucada; seresta; carimbo; tecnobrega; marcha carnavalesca; afoxe; bossanova; samba enredo; brazilian pop; pop brasileiro; maracatu; nova mpb; brazilian music; pagodao; music from bahia; vanguarda paulista; jovem guarda; xote; coco; repente; nordestino; moda de viola; queima; bregadeira; bumba meu boi; axe music; pagode romantico; brazilian gospel; clube da esquina
Bossa Nova | bra .65, jazz .35 | bossa nova; d:bossa nova; latin bossa nova
Funk Carioca | bra .75, elec .25 | funk carioca; favela funk; baile funk; funk paulista; brazilian funk; funk mandelao; funk melody; funk ostentacao; funk automotivo; funk proibidao; rasteirinha; brazilian trap
# --- Reggae and Caribbean
Reggae | reg 1 | reggae; roots reggae; rocksteady; ska; lovers rock; reggae gospel; mento; dub poetry; rub a dub; dancehall roots; reggae fusion roots; steppers; early reggae; skinhead reggae; nyabinghi; two tone; 2 tone; nu roots; spanish reggae; reggae en espanol; pacific reggae; african reggae; w:ska; uk reggae
Dancehall | reg 1 | dancehall; ragga; toasting; raggamuffin; ragga dancehall; bashment; shatta; bouyon; dancehall pop; trap dancehall; digital reggae
Dub | reg .8, elec .2 | dub; dub music; novo dub; dub reggae; psy dub reggae
Reggae Pop | reg .7, pop .3 | reggae pop; reggae fusion; pop reggae; tropical pop; island; island music; jawaiian; australian reggae fusion; pinoy reggae
Caribbean | reg .7, afr .3 | konpa; soca; calypso; zouk; kompa; compas; steel band; steelpan; chutney; rapso; junkanoo; kaseko; gwo ka; soca music; chutney soca; cadence lypso; cadence rampa; zouk love; biguine; groovy soca; power soca; parang; haitian; bubbling caribbean; rara; twoubadou; kizomba zouk; rabiz; sega; maloya; seggae; mizik rasin; french caribbean; goombay; ragga soca; spouge; twoubadou haitian; benna
# --- African
Afrobeats | afr 1 | afrobeats; afropop; afro pop; naija; alte; afro soul; afro r and b; afro fusion; afrofusion; nigerian pop; ghanaian pop; african popular; afro pop music; azonto afro; alté; tanzanian pop; ndombolo; coupe decale; afro; afro beats; african pop; uganda pop; zambian pop; asakaa; african popular music; afropiano; street pop
Amapiano | afr .65, elec .35 | amapiano; gqom; kwaito; private school piano; kuduro; kizomba; singeli; tarraxinha; african electronic; south african house; shangaan electro; batida; afro deep; bacardi; barcadi; mahraganat elec
African | afr 1 | african; music of africa; afrobeat; highlife; soukous; mbalax; griot; juju; fuji; marrabenta; rumba congolaise; congolese rumba; taarab; mbaqanga; isicathamiya; morna; funana; coladeira; salegy; bikutsi; makossa; benga; gnawa; desert blues; ethiopian; chimurenga; jit; semba; tuareg; tishoumaren; afro rock; palm wine; maskanda; marabi; wassoulou; mande; yoruba; apala; sakara; african gospel; hiplife african; african blues; tamborzao; cape verdean; south african; eritrean; somali; malagasy; assouf; zulu; bubblegum african; assiko; ziglibithy; zoblazo; sungura; zimdancehall; african folk; afro jazz; batuque; kilapanga; african traditional; congolese; african rumba; guinean; malian
# --- East Asia
K-Pop | kpop 1 | k pop; korean pop; k ballad; korean ballad; k ost; korean ost; trot; korean trot; k pop girl group; k pop boy group; korean; music of korea; music of south korea; pansori; korean court; korean traditional; korean folk; korean indie; k indie
K-Rock | rock .5, kpop .5 | k rock; korean rock
J-Pop | jpop 1 | j pop; japanese pop; city pop; kayokyoku; anison; anime song; anime; vocaloid; vocaloid music; shibuya kei; japanese idol; idol; j idol; denpa song; denpa; enka; ryukoka; japanese folk; minyo; min yo; japanese; music of japan; new music; group sounds; japanese city pop; picopop; akishibu kei; utattemita; touhou; seiyu; japanese traditional; nagauta; gagaku; jiuta; sokyoku; rokyoku; shomyo; sankyoku; shinkyoku; honkyoku; japanese r and b; japanese singer songwriter; techno kayo; j ambient; gunka; okinawan; ryukyuan; wagakki; mood kayo; folk japan; children's song japan
J-Rock | jpop .55, rock .45 | j rock; japanese rock; japanese alternative rock; japanese indie rock; japanese indie; j indie
Visual Kei | rock .45, metal .2, jpop .35 | visual kei; nagoya kei; oshare kei
C-Pop | cpop 1 | c pop; mandopop; cantopop; hokkien pop; hokkien; zhongguo feng; shidaiqu; chinese pop; taiwanese pop; chinese; music of china; chinese folk; chinese traditional; chinese classical; guoyue; music of taiwan; taiwanese hokkien; hong kong pop; hakka pop; chinese opera; peking opera; cantonese opera; hong kong english pop; taiwanese folk; campus folk; chinese style; chinese singer songwriter; mandarin; xinyao; tibetan pop; chinese ballad; sinogaze
# --- South Asia
Bollywood | desi 1 | bollywood; indian film; filmi; bollywood film; indian pop; hindi pop; tollywood; kollywood; sandalwood; mollywood; tamil film; telugu film; malayalam film; tamil pop; punjabi pop; desi pop; tamil film music; indi pop; hindi film music; hindi; tamil; telugu; malayalam; marathi; kannada; gujarati; bhojpuri; filmi ghazal; bengali film; bangladeshi pop; pakistani pop; odia; punjabi; w:indian film music; urdu pop; nepali pop; sri lankan pop; sinhala pop; bangla pop; nepali; assamese; haryanvi; rajasthani
Indian & Sufi | desi 1 | hindustani; hindustani classical; carnatic; carnatic music; indian classical; ghazal; qawwali; bhangra; geet; bengali; bengali music; rabindra sangeet; indian; indian folk; music of india; sufi; sufi music; bhajan; kirtan; devotional; hindu devotional; indian devotional; bangladeshi classical; baul; nazrul geeti; punjabi folk; thumri; khyal; dhrupad; raga; lavani; shabad; sikh; baila; music of pakistan; music of bangladesh; afghan pop; sitar; indian instrumental; indian fusion; carnatic fusion; nepali folk; sinhala; adhunik geet; ghazals; pashto; tala; nazrul sangeet; folk music of punjab; tamil folk; giddha
# --- Middle East and North Africa
Arabic | mena 1 | arabic; arabic pop; arab; rai; khaliji; shaabi; dabke; nasheed; islamic; music of egypt; egyptian; chaabi; mahraganat; andalusian classical; gnawa arab; arabic classical; tarab; lebanese pop; egyptian pop; moroccan pop; algerian; tunisian; berber; amazigh; kabyle; amazigh music; kabyle music; al jeel; arab pop; arabic folk; iraqi pop; gulf; levantine; sha bi; belly dance; bellydance; oriental; malhun; malouf; mezwed; maghreb; staifi; raï; syrian; arabic jazz; islamic music; quran; khaleeji; saudi; moroccan; andalusian; andalusi nubah; music of morocco; palestinian; yemeni; muwashshah; pop rai; aita; chaoui; arabic trap; arabic music; sudanese
Persian | mena 1 | persian; iranian pop; persian pop; persian traditional; persian classical; persian traditional music; iranian; music of iran; iranian folk; bandari; w:iranian pop music; azerbaijani; mugham; kurdish; kurdish folk; tajik; afghan; music of azerbaijan; dastgah; meykhana; azerbaijani pop; dengbej; persian folk
Turkish | mena .6, world .4 | arabesque; arabesk; turkish folk; turkish; ottoman classical; turkish classical; turkish art; turkish sanat; ottoman; ozgun; fantezi; fasil; turkish sufi; turku; music of turkey; oyun havasi; turkish folk music; anatolian; mevlevi; halay; protest turkish; ozgun muzik
Turkish Pop | pop .7, mena .3 | turkish pop
Mizrahi & Israeli | mena .6, world .4 | mizrahi; mizrahi music; yemenite jewish; israeli pop; israeli; music of israel; zemer ivri; israeli folk; mediterranean israeli; muzika mizrahit; land of israel songs; israeli singer songwriter
# --- World and regional
World | world 1 | world; world music; worldbeat; ethnic; ethnic fusion; world fusion; world music classical; folk world and country; aboriginal; indigenous; indigenous australian; native american; first nations; powwow; pacific; polynesian; hawaiian; maori; waiata; gamelan; tibetan; tuvan; throat singing; overtone singing; mongolian; siberian; inuit; peyote; hula; tahitian; balinese; sundanese; indonesian traditional; javanese; keroncong; tamazight; gospel world; traditional; traditional music; national; music of papua; fijian; samoan; tongan; melanesian; torres strait; caucasian; central asian; kazakh; kyrgyz; uzbek; turkmen; uyghur; tatar; bashkir; yakut; buryat; didgeridoo; pan flute; panpipe; steel guitar hawaiian; slack key guitar; folk fusion; ethno; new world; new ethnic; ritual; tribal world; shamanic; national song
Greek | world 1 | laiko; laika; entekhno; entechno; rebetiko; rembetika; cretan; nisiotika; greek folk; greek; music of greece; modern laika; skyladiko; pontic; greek traditional; laiko pop; laïko music; cypriot; epirus; byzantine; byzantine music; byzantine chant; dimotika; greek folk music; greek popular; laïkó; éntekhno; music of crete; rizitika; elafrolaiko; modern laiko; zeibekiko; hasapiko; syrtos; greek urban folk
Balkan | world 1 | balkan; turbo folk; chalga; balkan brass; bulgarian folk; narodnozabavna glasba; starogradska; sevdalinka; sevdah; kolo; gusle; tamburitza; tamburica; izvorna; becarac; ojkaca; klapa; serbian folk; croatian folk; bosnian folk; macedonian folk; albanian folk; albanian pop; romanian folk; manele; popcorn romanian; romanian pop; music of serbia; music of croatia; bulgarian pop; pop folk; novokomponovana; yugoslav pop; yu pop; serbian pop; croatian pop; bosnian pop; slovenian folk; slovenian pop; muzica populara; lautareasca; lautari; doina; music of albania; music of kosovo; tallava; iso polyphony; dalmatian; schlager balkan; estrada balkan; macedonian pop; music of bulgaria; music of romania; music of slovenia; zabavna; festivalska; narodna; folk pop balkan; turbo folk music; polka slovene; balkan folk; ethno pop balkan; romanian traditional; etno
Romani & Klezmer | world 1 | romani; romani music; gypsy; klezmer; jewish; hasidic; hasidic music; sephardic; cantorial; contemporary jewish religious; yiddish; jewish music; ladino; nigun; yiddish theatre; hazzanut; orthodox pop; jewish liturgical; hungarian romani; russian gypsy; roma; religious jewish; jewish folk; israeli hasidic; zemirot; ladino music
Schlager | world .75, pop .25 | schlager; schlager music; volksmusik; volkstumliche; volkstumliche musik; dansband; dansband music; levenslied; palingsound; nederpop schlager; discofox; popschlager; dansktop; ballermann; deutscher schlager; german schlager; austropop; wienerlied; stimmungslied; apres ski; partyschlager; vlaamse; vlaams; iskelma; humppa; jenkka; carnival; karneval; mallorca; heimatlied; alpenrock; ländler; landler; yodeling; yodel; guggenmusik; fanfare german; dutch language; nederlandstalig; smartlap; piraten; schrammelmusik; schunkel; german folk; bavarian folk; alpine folk; austrian folk; swiss folk; kabarett song; norwegian dansband; swedish dansband; danish folk pop; feestmuziek; carnavalsmuziek; volkslied; dutch folk; german traditional; marschmusik
Chanson | world .6, pop .4 | chanson; french chanson; musette; bal musette; ye ye; variete; variete francaise; nouvelle chanson; nouvelle chanson francaise; chanson francaise; bal; occitan; corsican; chanson realiste; french folk; corsican polyphonic; w:chanson; chanson quebecoise; french traditional; quebec; accordion; chanson a texte; music of france; polyphonic corsican; variety; w:variety; cabaret francais; french variety; belgian chanson; breton chanson
Italian Folk | world .6, pop .4 | canzone napoletana; neapolitan; neomelodic; neomelodica; liscio; tarantella; pizzica; italian folk; canzone; canzone italiana; trallalero; italian traditional; sardinian; sicilian; musica leggera; musica leggera italiana; tammurriata; stornello; musica popolare; ballo liscio
Fado & Iberian | world 1 | fado; portuguese; pimba; galician folk; galician traditional; basque; basque music; catalan; catalan music; cobla; sardana; jota; asturian folk; musica popular portuguesa; portuguese folk; iberian folk; galician; sardanas; trikitixa; cante alentejano; portuguese pop; portuguese music; castilian folk; canto popular; spanish folk; catalan rumba; rancho folclorico; basque folk; euskal; txalaparta; fandango; gallego; spanish traditional; tuna
Slavic | world 1 | russian chanson; russian pop; estrada; bard; russian folk; ukrainian folk; ukrainian pop; polish folk; disco polo; polish pop; czech folk; slovak folk; hungarian folk; nepzene; polka; oberek; mazurka; krakowiak; belarusian folk; russian romance; blatnaya pesnya; soviet; vocal instrumental ensemble; via; soviet pop; polish traditional; cimbalom; czardas; hungarian pop; russian traditional; tramping music; czech pop; slovak pop; biesiada; tanga polish; dechovka; brass polka; cossack; romance russian; russian romance song; russian; ukrainian; polish; w:russian pop music; romans; magyar nota; mulatos; goralska; highlander; chastushka; trampska; mor lam slavic; music of russia; music of ukraine; music of poland; baltic; latvian; lithuanian; estonian folk; latvian folk; lithuanian folk; estonian; estonian pop; armenian; armenian folk; georgian folk; georgian polyphony; armenian pop; armenian traditional; georgian; music of armenia; music of georgia; muzica usoara
Nordic Folk | world .6, folk .4 | nordic folk; nordic; nordic folk music; scandinavian folk; swedish folk; norwegian folk; danish folk; finnish folk; icelandic folk; joik; sami; sami music; faroese; rune singing; visor; nordic traditional; spelmansmusik; hardanger; kulning; finno ugric; viking folk; polska; gammaldans; swedish traditional; skillingtryck; nyckelharpa; karelian; gammaldans music; greenlandic; music of finland; music of norway; music of sweden; viking music
Southeast Asian | world .7, pop .3 | dangdut; pop melayu; malay; malay music; luk thung; luk krung; mor lam; mo lam; phleng phuea chiwit; thai pop; t pop; thai; v pop; vietnamese pop; nhac vang; nhac do; vietnamese; vietnamese bolero; indonesian pop; indo pop; original pilipino; original pilipino music; opm; pinoy pop; p pop; music of the philippines; philippine; pinoy; kundiman; visayan pop; malaysian pop; irama malaysia; lao; khmer; cambodian; burmese; myanmar; thai classical; campursari; dangdut koplo; koplo; indonesian folk; pop sunda; qasidah; harana; bisrock; cambodian classical; philippine classical; pop minang; thai folk; pop jawa; music of thailand; music of vietnam; music of indonesia; music of malaysia; thai country; filipino; kapampangan; ilocano; zapin; ghazal malay; pop batak; pop indonesia; budots; orkes melayu; nhac tre; lagu rakyat; phleng thai sakon; string; thai string; cai luong; vong co; ca tru; molam; pop daerah
# --- Faith, kids, spoken, seasonal
Gospel | gosp 1 | gospel; urban contemporary gospel; contemporary gospel; traditional black gospel; southern gospel; black gospel; black american; spirituals; negro spiritual; spiritual; gospel music; gospel choir; country gospel; praise; praise and worship; brass gospel; soul gospel; jubilee quartet; christian soul; gospel soul; sermon; afro american gospel; african american gospel
Worship & Christian | gosp 1 | contemporary christian; contemporary worship; christian; christian music; worship; ccm; christian pop; religious; religious music; christian hymn; hymn; hymns; christian adult contemporary; messianic; catholic; christian indie; contemporary christian music; christian country gospel; w:religious; christian electronic; christian dance; lds; spiritual pop; christian contemporary; youth worship; gospel pop; jesus; jesus music; w:christian music; louvor; praise music
Kids | kids 1 | children s; childrens; children; children s music; nursery rhymes; nursery rhyme; lullaby; lullabies; story; stories; educational; education; children s song; kinderlieder; preschool; kids; kindermusik; fairy tale; kindie rock; cartoon; childrens music; barnmusik; sing along; fairytale; barnvisor; children's song; children's music; cancion infantil; kinderlied
Comedy | talk 1 | comedy; comedy music; stand up comedy; stand up; novelty; parody; parody music; comedy rock; humour; humor; satire; observational comedy; musical comedy talk; prank; prank calls; sketch comedy; cabaret comedy; kabarett; improvisational comedy; black comedy; political satire; w:comedy; comedy horror; break in; surreal humour; insult comedy; novelty song; blue comedy; alternative comedy; skit; w:novelty; character comedy; prop comedy
Spoken Word | talk 1 | spoken word; poetry; audiobook; audio book; interview; speech; dialogue; monolog; monologue; radioplay; radio drama; audio drama; radio play; hörspiel; non music; public broadcast; public service announcement; promotional; podcast; documentary; health fitness; medical; sport; erotic; language instruction; lecture; reading; literature; rap poetry; slam poetry; reportage; audio play; hoerspiel; radio; interview disc; public speaking; storytelling; motivational; slam; poetry reading; occult; war; concert film; music video; narration
Christmas | xmas 1 | holiday; christmas; christmas music; christmas carol; christmas carols; carol; carols; christmas song; villancico; villancicos; aguinaldo; noel; new year; hanukkah; halloween; seasonal; weihnachtslied; advent; kolyadka; koleda; kolinda; julmusik; christmas album; christmas pop; w:holiday; xmas
# --- Pop (last: many names above are more specific)
Pop | pop 1 | pop; teen pop; europop; bubblegum; bubblegum pop; boy band; adult contemporary pop; vocal pop music; french pop; german pop; italian pop; swedish pop; finnish pop; dutch pop; nederpop; danish pop; norwegian pop; belgian pop; british pop; american pop; canadian pop; australian pop; greek pop; pop music; dance teen; latin crossover pop; ballad; ballade; d:ballad; sentimental ballad; pop ballad; ballads; party pop; global pop; beat pop; contemporary pop; contemporary hit radio; top 40; hot adult contemporary; pop standards; european pop; christmas pop song; piano pop; soft pop; country crossover pop; w:ballad; commercial; traditional pop modern; pop punk pop; internet; viral; icelandic pop; irish pop; scottish pop; welsh pop; hungarian; austrian pop; swiss pop; luxembourgish pop; maltese pop; eurovision; schlager pop; melodifestivalen; hi pop; jangle; power ballad pop; bubblegum music; popular
# --- Says nothing alone
Unclear | ctx | popular music; vocal; vocal music; a cappella; instrumental; instrumental music; song; music genre; cover; cover version; tribute; karaoke; remix; medley; live; compilation; greatest hits; other; unknown; various; independent; major; avantgarde pop; fusion genre; d:vocal; d:experimental; d:avantgarde; d:industrial noise; electronic instrument; female vocal; male vocal; singing; w:vocal music; underground; crossover genre; video album; extended play; single; album; mixtape; duet; concert; live album; live performance; w:song; summer hit; club; remix culture; megamix; medley music; test recording; d:special; stereo; technical test; w:concert; fusion music genre; music; urban music; ensemble; band; youtube; tiktok; entertainment
'''


def norm(s: str) -> str:
    s = unicodedata.normalize('NFKD', s.lower())
    s = ''.join(c for c in s if not unicodedata.combining(c))
    s = s.replace('&', ' and ').replace("rock 'n' roll", 'rock and roll').replace("'n'", ' n ')
    s = re.sub(r"[-/_.,’'()!]+", ' ', s)
    s = ' '.join(s.split())
    if s.endswith(' music') and s != 'light music':
        s = s[:-6]
    return s


def _parse():
    styles, names = [], {}
    for line in STYLES_TEXT.strip().split('\n'):
        line = line.strip()
        if not line or line.startswith('#'):
            continue
        name, shares, alts = [x.strip() for x in line.split('|')]
        if shares == 'ctx':
            weights = None
        else:
            weights = {}
            for part in shares.split(','):
                fam, w = part.split()
                assert fam in CLAN, (name, fam)
                weights[fam] = float(w)
            assert abs(sum(weights.values()) - 1) < 1e-6, name
        sid = len(styles)
        styles.append((name, weights))
        for alt in [name] + alts.split(';'):
            alt = alt.strip()
            if not alt:
                continue
            scope, key = ('d', alt[2:]) if alt.startswith('d:') else ('w', alt[2:]) if alt.startswith('w:') else ('', alt)
            for sc in (scope,) if scope else ('d', 'w'):
                k = (sc, norm(key))
                # A scoped name always wins; otherwise the first line that claims a name keeps it.
                if scope or k not in names:
                    names[k] = sid
    return styles, names


STYLES, NAMES = _parse()
STYLE_ID = {s[0]: i for i, s in enumerate(STYLES)}

# What a bare Discogs genre is worth when its styles say nothing.
DISCOGS_GENRE = {
    'Rock': 'Rock', 'Electronic': 'Electronic', 'Pop': 'Pop', 'Folk, World, & Country': None, 'Jazz': 'Jazz',
    'Funk / Soul': 'Soul', 'Classical': 'Classical', 'Hip Hop': 'Hip-Hop', 'Latin': 'Latin', 'Stage & Screen': 'Soundtrack',
    'Reggae': 'Reggae', 'Blues': 'Blues', 'Non-Music': 'Spoken Word', "Children's": 'Kids', 'Brass & Military': 'Classical',
}


def discogs_style(style: str, genres) -> int | None:
    """Style id for a Discogs style in the context of the album's genres (None = says nothing)."""
    n = norm(style)
    g = set(genres)
    if n == 'hardcore':
        return STYLE_ID['Hardstyle & Hardcore'] if 'Electronic' in g and 'Rock' not in g else \
            STYLE_ID['Boom Bap'] if 'Hip Hop' in g and 'Rock' not in g else STYLE_ID['Hardcore Punk']
    if n == 'trap':
        return STYLE_ID['Trap'] if 'Hip Hop' in g else STYLE_ID['Dubstep & Bass']
    if n == 'lo fi':
        return STYLE_ID['Lo-Fi Beats'] if ('Hip Hop' in g or 'Electronic' in g) and 'Rock' not in g else STYLE_ID['Lo-Fi Indie']
    if n in ('experimental', 'avantgarde'):
        return STYLE_ID['IDM & Experimental'] if 'Electronic' in g and 'Rock' not in g else STYLE_ID['Art Rock'] if 'Rock' in g else \
            STYLE_ID['Jazz'] if 'Jazz' in g else STYLE_ID['Modern Classical'] if 'Classical' in g else None
    if n in ('contemporary', 'modern'):
        return STYLE_ID['Modern Classical'] if 'Classical' in g else STYLE_ID['Jazz'] if 'Jazz' in g else None
    if n == 'romantic':
        return STYLE_ID['Romantic & Orchestral'] if 'Classical' in g else None
    if n == 'psychedelic':
        return STYLE_ID['Trance'] if 'Electronic' in g and 'Rock' not in g else STYLE_ID['Psychedelic Rock']
    if n == 'vocal':
        return STYLE_ID['Vocal Jazz'] if 'Jazz' in g else STYLE_ID['Easy Listening'] if g <= {'Pop', 'Stage & Screen'} else None
    if n == 'ballad':
        return STYLE_ID['Soft Rock'] if 'Rock' in g and 'Pop' not in g else STYLE_ID['R&B'] if 'Funk / Soul' in g else \
            STYLE_ID['Latin Pop'] if 'Latin' in g else STYLE_ID['Pop'] if 'Pop' in g else None
    if n in ('instrumental', 'theme'):
        return STYLE_ID['Soundtrack'] if 'Stage & Screen' in g else STYLE_ID['Alternative Hip-Hop'] if 'Hip Hop' in g else None
    if n == 'comedy' or n == 'parody' or n == 'novelty':
        return STYLE_ID['Comedy']
    if n == 'religious':
        return STYLE_ID['Worship & Christian'] if 'Classical' not in g else STYLE_ID['Opera & Choral']
    if n == 'tribal':
        return STYLE_ID['Techno'] if 'Electronic' in g else STYLE_ID['World']
    if n == 'acoustic':
        return STYLE_ID['Singer-Songwriter'] if g & {'Folk, World, & Country', 'Pop', 'Rock'} else None
    if n == 'folk':
        # Discogs files every country's traditional music under Folk; "Folk, World" with no Rock/Pop is often regional.
        return STYLE_ID['Folk']
    if n == 'breaks' and 'Hip Hop' in g and 'Electronic' not in g:
        return STYLE_ID['Turntablism']
    sid = NAMES.get(('d', n))
    return None if sid is None or STYLES[sid][1] is None else sid


def wikidata_style(label: str) -> int | None:
    n = norm(label)
    sid = NAMES.get(('w', n))
    if sid is None:
        for tail in (' genre', ' song', ' songs', ' style', ' rock music'):
            if n.endswith(tail):
                sid = NAMES.get(('w', n[: -len(tail)].strip()))
                if sid is not None:
                    break
    return None if sid is None or STYLES[sid][1] is None else sid
