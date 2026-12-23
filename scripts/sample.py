"""Write public/sample.csv: a believable small library for trying Playlistr without an account."""
import csv
import os

S = '''
Weird Fishes / Arpeggi|Radiohead|In Rainbows|2007
Everything in Its Right Place|Radiohead|Kid A|2000
Do I Wanna Know?|Arctic Monkeys|AM|2013
505|Arctic Monkeys|Favourite Worst Nightmare|2007
When the Sun Hits|Slowdive|Souvlaki|1993
Only Shallow|My Bloody Valentine|Loveless|1991
The Less I Know the Better|Tame Impala|Currents|2015
Lover, You Should've Come Over|Jeff Buckley|Grace|1994
Reptilia|The Strokes|Room on Fire|2003
Mr. Brightside|The Killers|Hot Fuss|2004
Feel Good Inc.|Gorillaz|Demon Days|2005
Float On|Modest Mouse|Good News for People Who Love Bad News|2004
Wake Up|Arcade Fire|Funeral|2004
Bloodbuzz Ohio|The National|High Violet|2010
Motion Sickness|Phoebe Bridgers|Stranger in the Alps|2017
Bags|Clairo|Immunity|2019
Space Song|Beach House|Depression Cherry|2015
Smells Like Teen Spirit|Nirvana|Nevermind|1991
Black Hole Sun|Soundgarden|Superunknown|1994
Creep|Radiohead|Pablo Honey|1993
Song 2|Blur|Blur|1997
There Is a Light That Never Goes Out|The Smiths|The Queen Is Dead|1986
Just Like Heaven|The Cure|Kiss Me, Kiss Me, Kiss Me|1987
Love Will Tear Us Apart|Joy Division|Substance|1988
Cherry-coloured Funk|Cocteau Twins|Heaven or Las Vegas|1990
Bohemian Rhapsody|Queen|A Night at the Opera|1975
Black Dog|Led Zeppelin|Led Zeppelin IV|1971
Gimme Shelter|The Rolling Stones|Let It Bleed|1969
Baba O'Riley|The Who|Who's Next|1971
Back in Black|AC/DC|Back in Black|1980
Dreams|Fleetwood Mac|Rumours|1977
Hotel California|Eagles|Hotel California|1976
Comfortably Numb|Pink Floyd|The Wall|1979
Thunderstruck|AC/DC|The Razors Edge|1990
Born to Run|Bruce Springsteen|Born to Run|1975
Sultans of Swing|Dire Straits|Dire Straits|1978
Everlong|Foo Fighters|The Colour and the Shape|1997
Purple Haze|The Jimi Hendrix Experience|Are You Experienced|1967
More Than a Feeling|Boston|Boston|1976
Paint It, Black|The Rolling Stones|Aftermath|1966
Come Together|The Beatles|Abbey Road|1969
Free Bird|Lynyrd Skynyrd|(Pronounced 'Leh-'nerd 'Skin-'nerd)|1973
Master of Puppets|Metallica|Master of Puppets|1986
Paranoid|Black Sabbath|Paranoid|1970
The Trooper|Iron Maiden|Piece of Mind|1983
Chop Suey!|System of a Down|Toxicity|2001
Symphony of Destruction|Megadeth|Countdown to Extinction|1992
Money Trees|Kendrick Lamar|good kid, m.A.A.d city|2012
Alright|Kendrick Lamar|To Pimp a Butterfly|2015
Juicy|The Notorious B.I.G.|Ready to Die|1994
N.Y. State of Mind|Nas|Illmatic|1994
Shook Ones, Pt. II|Mobb Deep|The Infamous|1995
SICKO MODE|Travis Scott|ASTROWORLD|2018
Passionfruit|Drake|More Life|2017
No Role Modelz|J. Cole|2014 Forest Hills Drive|2014
Ms. Jackson|Outkast|Stankonia|2000
Runaway|Kanye West|My Beautiful Dark Twisted Fantasy|2010
Doo Wop (That Thing)|Lauryn Hill|The Miseducation of Lauryn Hill|1998
C.R.E.A.M.|Wu-Tang Clan|Enter the Wu-Tang (36 Chambers)|1993
Still D.R.E.|Dr. Dre|2001|1999
EARFQUAKE|Tyler, The Creator|IGOR|2019
a lot|21 Savage|i am > i was|2018
All Caps|Madvillain|Madvillainy|2004
Lose Yourself|Eminem|8 Mile|2002
The Next Episode|Dr. Dre|2001|1999
Praise the Lord (Da Shine)|A$AP Rocky|TESTING|2018
Electric Relaxation|A Tribe Called Quest|Midnight Marauders|1993
Perdikomata|Villagers of Ioannina City|Riza|2014
Akou Mana|Active Member|Stin Ora Ton Skion|1994
Kalimera Ellada|Goin' Through|Vendetta|2006
San Erthi I Mera|Stavento|Mia Fora Ki Enan Kero|2010
Sti Discothèque|Imiskoubria|O Diskos Pou Diafimizete|1997
Blinding Lights|The Weeknd|After Hours|2019
Kill Bill|SZA|SOS|2022
Nights|Frank Ocean|Blonde|2016
Untitled (How Does It Feel)|D'Angelo|Voodoo|2000
On & On|Erykah Badu|Baduizm|1997
No Diggity|Blackstreet|Another Level|1996
Say My Name|Destiny's Child|The Writing's on the Wall|1999
Leave the Door Open|Silk Sonic|An Evening With Silk Sonic|2021
Pink + White|Frank Ocean|Blonde|2016
Superstition|Stevie Wonder|Talking Book|1972
September|Earth, Wind & Fire|The Best of Earth, Wind & Fire, Vol. 1|1978
What's Going On|Marvin Gaye|What's Going On|1971
Respect|Aretha Franklin|I Never Loved a Man the Way I Love You|1967
Lovely Day|Bill Withers|Menagerie|1977
Move On Up|Curtis Mayfield|Curtis|1970
Billie Jean|Michael Jackson|Thriller|1982
Like a Prayer|Madonna|Like a Prayer|1989
Toxic|Britney Spears|In the Zone|2003
Teenage Dream|Katy Perry|Teenage Dream|2010
Bad Romance|Lady Gaga|The Fame Monster|2009
Levitating|Dua Lipa|Future Nostalgia|2020
Espresso|Sabrina Carpenter|Short n' Sweet|2024
As It Was|Harry Styles|Harry's House|2022
Good Luck, Babe!|Chappell Roan|Good Luck, Babe!|2024
bad guy|Billie Eilish|WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?|2019
thank u, next|Ariana Grande|thank u, next|2019
Shape of You|Ed Sheeran|÷|2017
Style|Taylor Swift|1989|2014
Cruel Summer|Taylor Swift|Lover|2019
Dancing On My Own|Robyn|Body Talk|2010
Dancing Queen|ABBA|Arrival|1976
Africa|Toto|Toto IV|1982
Tim McGraw|Taylor Swift|Taylor Swift|2006
One More Time|Daft Punk|Discovery|2001
Around the World|Daft Punk|Homework|1997
Strobe|deadmau5|For Lack of a Better Name|2009
Innerbloom|RÜFÜS DU SOL|Bloom|2015
Windowlicker|Aphex Twin|Windowlicker|1999
Archangel|Burial|Untrue|2007
Levels|Avicii|Levels|2011
Opus|Eric Prydz|Opus|2016
Midnight City|M83|Hurry Up, We're Dreaming|2011
Hey Boy Hey Girl|The Chemical Brothers|Surrender|1999
Born Slippy (Nuxx)|Underworld|Born Slippy|1995
Inner City Life|Goldie|Timeless|1995
Scary Monsters and Nice Sprites|Skrillex|Scary Monsters and Nice Sprites|2010
Music Sounds Better with You|Stardust|Music Sounds Better with You|1998
Teardrop|Massive Attack|Mezzanine|1998
Avril 14th|Aphex Twin|Drukqs|2001
An Ending (Ascent)|Brian Eno|Apollo|1983
Kerala|Bonobo|Migration|2017
Jolene|Dolly Parton|Jolene|1974
Ring of Fire|Johnny Cash|Ring of Fire|1963
Tennessee Whiskey|Chris Stapleton|Traveller|2015
Slow Burn|Kacey Musgraves|Golden Hour|2018
Something in the Orange|Zach Bryan|American Heartbreak|2022
Skinny Love|Bon Iver|For Emma, Forever Ago|2007
The Boxer|Simon & Garfunkel|Bridge Over Troubled Water|1970
River|Joni Mitchell|Blue|1971
Pink Moon|Nick Drake|Pink Moon|1972
Tití Me Preguntó|Bad Bunny|Un Verano Sin Ti|2022
Gasolina|Daddy Yankee|Barrio Fino|2004
TQG|KAROL G|MAÑANA SERÁ BONITO|2023
La Camisa Negra|Juanes|Mi Sangre|2004
Vivir Mi Vida|Marc Anthony|3.0|2013
Obsesión|Aventura|We Broke the Rules|2002
Ella Baila Sola|Eslabon Armado|DESVELADO|2023
Hips Don't Lie|Shakira|Oral Fixation, Vol. 2|2006
DESPECHÁ|ROSALÍA|MOTOMAMI +|2022
Dynamite|BTS|Dynamite|2020
How You Like That|BLACKPINK|THE ALBUM|2020
Super Shy|NewJeans|Get Up|2023
Plastic Love|Mariya Takeuchi|Variety|1984
アイドル|YOASOBI|アイドル|2023
Could You Be Loved|Bob Marley & The Wailers|Uprising|1980
Get Busy|Sean Paul|Dutty Rock|2002
Last Last|Burna Boy|Love, Damini|2022
Essence|Wizkid|Made in Lagos|2020
So What|Miles Davis|Kind of Blue|1959
Take Five|The Dave Brubeck Quartet|Time Out|1959
Naima|John Coltrane|Giant Steps|1960
Feeling Good|Nina Simone|I Put a Spell on You|1965
Clair de lune|Claude Debussy|Suite bergamasque|1905
Time|Hans Zimmer|Inception|2010
Nuvole bianche|Ludovico Einaudi|Una mattina|2004
Basket Case|Green Day|Dookie|1994
All the Small Things|blink-182|Enema of the State|1999
Blitzkrieg Bop|Ramones|Ramones|1976
Misery Business|Paramore|Riot!|2007
Welcome to the Black Parade|My Chemical Romance|The Black Parade|2006
In the End|Linkin Park|Hybrid Theory|2000
All I Want for Christmas Is You|Mariah Carey|Merry Christmas|1994
Last Christmas|Wham!|Last Christmas|1984
TEXAS HOLD 'EM|Beyoncé|COWBOY CARTER|2024
Redbone|Childish Gambino|"Awaken, My Love!"|2016
Texas Sun|Khruangbin|Texas Sun|2020
Pyramids|Frank Ocean|channel ORANGE|2012
Rosyln|Bon Iver|The Twilight Saga: New Moon|2009
'''

here = os.path.dirname(os.path.abspath(__file__))
rows = [line.split('|') for line in S.strip().split('\n')]
assert all(len(r) == 4 for r in rows), [r for r in rows if len(r) != 4]
with open(os.path.join(here, '..', 'public', 'sample.csv'), 'w', encoding='utf-8', newline='') as fh:
    w = csv.writer(fh)
    w.writerow(['Track name', 'Artist name', 'Album', 'Release date'])
    w.writerows(rows)
print(len(rows), 'songs')
