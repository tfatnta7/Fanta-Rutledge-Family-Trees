// Where relatives came from and lived. Only those who have died are listed.
// [place, lat, lng, [[id, what the records show]], note when nobody can be named]
window.PLACES=[
["Unhošť, Bohemia",50.085,14.130,[["frantisek-sr","Lived here"],["frank-sr","Came from here"]]],
["Tuchoměřice, Bohemia",50.133,14.283,[["katerina-k","Came from here"]]],
["Rokycany, Bohemia",49.743,13.595,[["matej","Lived here"],["marie-t","Came from here"],["anna-sima","Came from here"],["frank-sr","Married here, 1811"],["marie-1812","Born here, 1812"]]],
["Trubín, Bohemia",49.945,13.995,[["katerina","Came from here"]]],
["Beroun, Bohemia",49.964,14.072,[["spirek","Lived here"],["frank1","Lived here before emigrating"],["anna-s","Lived here before emigrating"],["joseph","Born here, 1849"],["mary-h","Born here, 1856"]]],
["Bohemia (town not found)",49.45,15.3,[["catharine","Born in Bohemia"],["christina","Born in Bohemia"],["frank-1863","Born in Bohemia"],["barbara-p","Born in Bohemia"],["antonie-s","Born in Bohemia"],["antonie","Born in Bohemia"]]],
["Cleveland, Ohio",41.499,-81.694,[["frank1","Lived and died here"],["anna-s","Lived here"],["joseph","Lived here"],["antonie-s","Married here, 1876"],["antonie","Married here, 1883"],["mary-1877","Born here, 1877"],["charley","Lived here"],["anna-j","Lived here"]]],
["Bay Village, Ohio",41.485,-81.922,[["charley","Lived here"],["irwin","Lived here"]]],
["Sweden (town not found)",59.6,15.2,[["alice-s","Born here, 1858"]]],
["Germany (town not found)",51.2,10.4,[["selma-l","Born here, 1852"]]],
["Norway (town not found)",60.6,9.0,[],"Home of Otto Sandvik's parents and Mina Sandvik's father. Their names have not been found."],
["Chicago, Illinois",41.878,-87.630,[["alice-s","Lived on Craft Street, 1900"],["selma-l","Lived here by 1900"],["walter-s","Born here, 1886"],["gertrude-s","Born here"],["richard-l","Lived here"],["roland","Born here, 1922"],["sherry","Born here, 1947"],["david","Born here, 1909"],["esther","Born here, 1908"],["gail","Born here, 1939"],["sebre","Married here, 1907"],["ethel","Lived here"],["otto","Lived here in 1930"],["mina","Lived here in 1930"]]],
["Oak Park, Illinois",41.885,-87.784,[["david","Married here, 1931"],["esther","Married here, 1931"]]],
["McHenry, Illinois",42.333,-88.267,[["sebre","Born here, 1877"]]],
["Illinois (town not found)",40.0,-89.2,[["sd-baldwin","Born in Illinois"]]],
["Wisconsin (town not found)",44.5,-89.7,[["mina","Born in Wisconsin"]]],
["Fort Wayne, Indiana",41.079,-85.139,[["david","Living here by 1950"],["esther","Living here by 1950"],["otto","Died here, 1973"]]],
["Pennsylvania (town not found)",40.9,-77.7,[["sara-l","Born in Pennsylvania"]]],
["Virginia (town not found)",37.5,-79.0,[["charles-asher","Born in Virginia"]]],
["Tennessee (unproven)",35.9,-86.4,[["john-r","Possibly born here"]]],
["Garrard County, Kentucky",37.64,-84.54,[["john-r","Married here, 1865; buried here"],["sarah-a","Married here, 1865; buried here"],["c-anderson","Married here, 1895"],["millie","Married here, 1895"],["wm-arthur","Born here, 1900"]]],
["Lincoln County, Kentucky",37.46,-84.66,[["c-anderson","Married here, 1911"],["bertha","Married here, 1911"]]],
["Greenup County, Kentucky",38.57,-82.83,[["charles-sr","Married here, 1940"],["emma","Married here, 1940"]]],
["Butler County / Fairfield, Ohio",39.346,-84.561,[["wm-arthur","Married here, 1921"],["alma","Married here, 1921"],["charles-sr","Lived in Fairfield"]]],
["New Weston, Ohio",40.338,-84.643,[["claude","Born here, 1880"]]],
["Preble County, Ohio",39.74,-84.65,[["claude","Married here, 1897"],["lessie","Married here, 1897"]]],
["Mason County, West Virginia",38.78,-82.02,[["lessie","Died here, 1944"]]],
["Abilene, Texas",32.449,-99.733,[["eslie-t","Lived here"],["mattie-t","Lived here"],["billie","Lived here in 1940"]]],
["Bexar County (San Antonio), Texas",29.424,-98.494,[["roland","Married here, 1945"],["billie","Married here, 1945"]]],
["Columbus, Ohio",39.961,-82.999,[["roland","Died here, 1976"]]]
];
// [family line, from, to, who and when, true when they crossed the ocean]
const P=n=>{const p=PLACES.find(x=>x[0].startsWith(n));return [p[1],p[2]]};
window.ROUTES=[
["F",P("Beroun"),P("Cleveland"),"Frank and Anna Fanta with their children: Beroun to Cleveland, c. 1865–70",1],
["F",P("Bohemia"),P("Cleveland"),"Antonie Smrt (by 1876) and Antonie Kovarik (1880): Bohemia to Cleveland",1],
["S",P("Sweden"),P("Chicago"),"Alice Swanson: Sweden to Chicago, 1880",1],
["S",P("Germany"),P("Chicago"),"Selma Lange: Germany to Chicago, 1885",1],
["BW",P("Norway"),P("Chicago"),"Otto Sandvik's parents: Norway to Illinois, by 1885",1],
["BW",P("Norway"),P("Wisconsin"),"Mina Sandvik's father: Norway to Wisconsin, by about 1889",1],
["BW",P("Pennsylvania"),P("McHenry"),"Sara L. Baldwin: Pennsylvania to Illinois, by 1877"],
["BW",P("McHenry"),P("Chicago"),"Sebre Baldwin: McHenry to Chicago, by 1907"],
["BW",P("Chicago"),P("Fort Wayne"),"David and Esther Baldwin: Chicago to Fort Wayne, by 1950"],
["R",P("Virginia"),P("Garrard"),"Charles Asher: born in Virginia, later in Kentucky"],
["R",P("Garrard"),P("Butler"),"William Arthur Rutledge: Kentucky to Ohio, by 1921"],
["S",P("Abilene"),P("Chicago"),"Billie Jo Taylor Swanson: Texas to Chicago, by 1947"],
["S",P("Chicago"),P("Columbus"),"Roland Swanson: Chicago to Columbus, by 1976"]
];
window.STORIES=[
{line:"F",family:"Fanta",from:"Bohemia (today the Czech Republic)",to:"Cleveland, Ohio",when:"c. 1865–70",who:["frank1","anna-s","joseph","catharine","christina","mary-h","barbara-p","frank-1863","antonie-s","antonie"],
text:["Frank Fanta and Anna Spirek left the Beroun area with their children about 1865 or 1866 and were in Cleveland by 1870. Frank died there in 1878.","Their son Joseph, born in Beroun in 1849, later married two women who were also born in Bohemia: Antonie Smrt, in America by 1876, and Antonie Kovarik, who arrived in 1880."],
sure:"Strong: censuses, plus Beroun parish baptisms for the children born there.",open:"No ship or passenger record has been found."},
{line:"S",family:"Swanson",from:"Sweden and Germany",to:"Chicago, Illinois",when:"1880 and 1885",who:["alice-s","walter-s","selma-l","gertrude-s"],
text:["Alice Swanson was born in Sweden in 1858 and arrived in 1880. By 1900 she was raising six children on Craft Street in Chicago. Her son Walter was born there in 1886.","Selma Lange was born in Germany in 1852 and arrived in 1885. Her daughter Gertrude was born in Illinois and married Walter Swanson in 1918, joining the Swedish and German sides."],
sure:"Alice: very high (census). Selma as Gertrude's mother: about 95%.",open:"Home towns, ship records, and the names of Alice's husband and Gertrude's father."},
{line:"BW",family:"Baldwin",from:"Norway",to:"Illinois and Wisconsin",when:"by 1885 and by about 1889",who:["otto","mina","esther","gail"],
text:["The Norwegian roots come through Esther Sandvik, who married David Baldwin in 1931. The 1930 census says both parents of her father Otto were born in Norway, as was the father of her mother Mina.","The Baldwin name itself was already American: census records show those earlier generations born in Illinois and Pennsylvania."],
sure:"The birthplaces come from the 1930 census.",open:"The immigrants' names, their home towns and the year they arrived."},
{line:"R",family:"Rutledge",from:"Not found yet",to:"Kentucky, then Ohio",when:"unknown",who:["john-r","sarah-a","charles-asher","sarah-asher"],
text:["No immigrant has been found on the Rutledge side. The family was already in America by the early 1800s.","The furthest back we can see is John R. Rutledge, born in 1842 (possibly in Tennessee), and the Asher family: Charles born about 1809 in Virginia and Sarah about 1810 in Kentucky."],
sure:"Nothing is claimed about a home country: no record found so far names one.",open:"Who first crossed the ocean, from where, and when."}
];
