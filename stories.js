// Researched additions about relatives who have died. Sources are linked on each profile.
(function(){
const wt={t:"WikiTree: Fanta genealogy",u:"https://www.wikitree.com/genealogy/FANTA"};
const vav={t:"WikiTree: Vavřinec Fanta",u:"https://www.wikitree.com/wiki/Fanta-44"};
const cz={t:"Encyclopedia of Cleveland History: Czechs",u:"https://case.edu/ech/articles/c/czechs"};
const chuck={t:"Avance Funeral Home obituary and guest book",u:"https://www.avancefuneralhome.com/obituary/Charles-RutledgeJr/guest-book"};
const ron={t:"Cleveland.com obituary, 2015",u:"https://www.legacy.com/us/obituaries/cleveland/name/ronald-fanta-obituary?id=20431648"};
const way={t:"Frederick Funeral Home obituary",u:"https://www.frederickfh.com/obituary/6518237/print"};
const bay={t:"Bay Village Historical Society",u:"https://www.bayhistorical.com/100th-anniversary-of-parkview-school/"};
const pat={t:"U.S. patent 3,873,716 (Google Patents)",u:"https://patents.google.com/patent/US3873716A/en"};
const pat2={t:"Justia: P&G patent with Joel Shulman",u:"https://patents.justia.com/inventor/joel-i-shulman"};
const jos={t:"Ancestry record index: Joseph Fanta",u:"https://www.ancestry.com/genealogy/records/results?firstName=joseph&lastName=fanta"};
const fg={t:"Find a Grave: Frank Fanta (1863–1953)",u:"https://www.findagrave.com/memorial/141490768/frank-fanta"};
const csr={t:"Tribute Archive: Charles H. Rutledge, Sr.",u:"https://www.tributearchive.com/obituaries/12792056/charles-h.-rutledge,-sr."};
const anc={t:"Ancestry record index: Charles Rutledge",u:"https://www.ancestry.com/genealogy/records/results?firstName=charles&lastName=rutledge&page=2"};
const fgc={t:"Find a Grave: Charles Anderson Rutledge",u:"https://www.findagrave.com/memorial/167747603/charles-anderson-rutledge"};
const dc=(t,id)=>({t:"FamilySearch: "+t,u:"https://www.familysearch.org/ark:/61903/1:1:"+id});
const br=(y,v,n)=>({t:"Beroun parish baptisms, "+y+" (Beroun "+v+", scan "+n+")",u:"https://ebadatelna.soapraha.cz/d/"+(v==14?3916:3917)+"/"+n});
const b49=br(1849,14,199), b56=br(1856,15,138);
const rk=(w,book,scan,id)=>({t:"Rokycany parish "+w,u:"https://www.portafontium.eu/iipimage/"+id+"/rokycany-"+book+"_"+scan});
const m08=rk("marriage register, 1808","21","0110-o",30067905), m11=rk("marriage register, May 28, 1811","21","0165-o",30067905), b12=rk("baptism register, February 1812","09","0320-n",30067893);
const c70=dc("1870 census, Cleveland","M6KG-8XH"), c80=dc("1880 census, Brecksville","M8MS-HDD"), c00=dc("1900 census, Cleveland","MMZH-TPQ"), c10=dc("1910 census, Cleveland","MLDD-GWC");
const w76=dc("1876 marriage of Joseph Fanta and Antonie Smirt","XZ6L-T3X"), w83=dc("1883 marriage of Joseph V. Fanta and Antonia Kovarik","Z8S8-JN2M"), w04=dc("1904 marriage of Charles J. Fanta","Z848-Q7ZM"), d43=dc("Charles J. Fanta death record, 1943","X8SJ-HVX");
const mb=dc("1877 birth record, Cleveland","XDT6-57S"), cb=dc("1879 birth record, Brecksville","VR9S-5X5");
const enq={t:"Cincinnati Enquirer, June 2005 (Newspapers.com)",u:"https://www.newspapers.com/newspage/102568625/"}, m40=dc("1940 marriage record, Greenup Co., KY","Q2DX-1GT3"), c30=dc("1930 census, Middletown, OH","X4SD-12C"), c10k=dc("1910 census, Crab Orchard, KY","M263-3T4"), c10o=dc("1910 census, Butler Co., OH","MLZ2-D86"), c20k=dc("1920 census, Crab Orchard, KY","MHGJ-VJH");
const a50=dc("1850 census, Mercer Co., KY","M65X-L7T"), a60=dc("1860 census, Mercer Co., KY","MZBH-C41"), sd=dc("Kentucky death record, 1911","NS9R-MF8"), sg=dc("Find a Grave index","QVGK-YYJN");
const add={
"frank-sr":{story:"Born in Unhošť, the son of František Fanta and Kateřina Kaubek. At about 25 he married Anna, born Šíma, a widow in Rokycany, on May 28, 1811. Their daughter Marie was born there the next February. Beroun baptism records name him as Frank's father; he had died by 1849.",notes:"Confidence that he is Frank's father: very high, about 98%. Name, trade, hometown and wife all match across the 1812 Rokycany and 1849 and 1856 Beroun records. Frank's own birth record has not been found.",sources:[m11,b12,b49,b56]},
"frantisek-sr":{story:"A burgher of Unhošť, named with Kateřina as the parents of the groom in an 1811 Rokycany marriage entry. An 1824 Unhošť entry calls him a master miller.",notes:"Confidence that he is the younger František's father: very high, about 98%, because the 1811 marriage entry names him. His own birth and marriage have not been found.",sources:[m11]},
"katerina-k":{story:"Born Kateřina Kaubek, from Tuchoměřice. She and František lived in Unhošť.",notes:"Confidence that she is the younger František's mother: very high, about 98%, named in his 1811 marriage entry.",sources:[m11]},
matej:{story:"A master furrier and burgher of Rokycany, and Anna's father.",notes:"Confidence that he is Anna's father: very high, about 98%. Named in her 1808 marriage and in her daughter's 1812 baptism.",sources:[m08,b12]},
"marie-t":{story:"Anna's mother, of Rokycany.",notes:"Confidence that she is Anna's mother: very high, about 98%. The spelling of her maiden name, Tylkofer, is my best reading of the handwriting.",sources:[m08,b12]},
"marie-1812":{story:"The daughter of František and Anna, born in Rokycany in February 1812. Nothing later about her has been found.",notes:"Confidence in this link: very high, about 99%, from her baptism entry.",sources:[b12]},
"anna-sima":{story:"Born about 1784 to Matěj Šíma and Marie. In 1808 she married František Havelka, a master clothmaker. Widowed, she married František Fanta in 1811.",notes:"Confidence that she is Frank's mother: very high, about 98%. Beroun records call Frank's mother Anna, born Šíma, from Rokycany.",sources:[m08,m11,b12,b49,b56]},
spirek:{story:"Named in Beroun baptism records as Anna Spirek's father. The 1849 entry calls him a resident of Beroun; the 1856 entry calls him a farmer or estate manager there.",notes:"Confidence in this link: very high, about 99%.",sources:[b49,b56]},
katerina:{story:"Named in Beroun baptism records as Anna Spirek's mother, born Kočí, from Trubín, near Beroun. She had died by 1849.",notes:"Confidence in this link: very high, about 99%.",sources:[b49,b56]},
"mary-h":{story:"She was baptized Marie in Beroun on September 2, 1856, the day she was born, at house No. 96 in the town. She came to America as a child with her parents. Her Ohio death record names Frank Fanta and Anna Spirek as her parents and gives her birth date as September 5.",notes:"Confidence in this link: very high, about 99%.",sources:[b56,c70,dc("Ohio death record","X6G7-ZFM")]},
"barbara-p":{story:"Born in Bohemia about 1865 and in Cleveland by 1870. She later married into the Peterka family. Her Ohio death record names Frank Fanta and Anna Spirek as her parents, which makes her Joseph's sister.",notes:"Confidence in this link: very high, about 98%.",sources:[c70,c10,dc("Ohio death record","XZ8R-8L5")]},
frank1:{story:"Beroun baptism records show him as a journeyman miller and groats maker in 1849, and a master miller and burgher of the town by 1856. In the mid 1860s he took his family to America, and the 1870 census lists him, age 56, in Cleveland. He died there in 1878. The city had three Czech families in 1850 and 696 by 1870.",notes:"Confidence that the Beroun miller and the Cleveland Frank are the same man: very high, about 97%. The wife's and children's names and ages match.",sources:[b49,b56,c70,cz,fg]},
"anna-s":{story:"Born Anna Špírek, daughter of František Špírek and Kateřina Kočí. She moved with her family from Beroun to Cleveland, where the 1870 and 1880 censuses list her. A Find a Grave family listing gives her dates as 1825–1903, which agrees with the family chart.",notes:"Confidence in her parents: very high, about 99%.",sources:[b49,b56,c70,fg]},
joseph:{died:"Feb 18, 1937",story:"He was born in Beroun on February 22, 1849, at house No. 29 in the Pilsen suburb, and came to Cleveland as a teenager. In 1880 he was a farmer and machinist in Brecksville. He married Antonie Smrt in 1876 and Antonie Kovarik in 1883. He died in Lakewood, Ohio.",notes:"Confidence that Frank and Anna are his parents: very high, about 99% (baptism and death record).",sources:[b49,c80,c00,c10,w76,w83,dc("Ohio death record","XZDG-BXD")]},
"antonie-s":{story:"Joseph's first wife. They married in 1876, and the 1880 census lists her as Nettie, age 30, with Mary, 3, and Charles, 8 months. Joseph had remarried by 1883. How this marriage ended has not been found.",notes:"Confidence that she is Charley's mother: about 95%. Her daughter Mary's 1877 birth record names Toni Smrt, Charley's 1879 birth record names his mother Antona, and the other Antonie only arrived in 1880. Your original chart shows Antonie Kovarik.",sources:[w76,c80,w04,mb,cb]},
antonie:{story:"Joseph's second wife. The 1900 census says she was born in Bohemia in January 1859, arrived in 1880, and had two children, Mary and Frank.",notes:"Confidence: very high, about 95%, that she is the mother of Mary and Frank, and that she was Charley's stepmother rather than his birth mother (about 95%).",sources:[w83,c00]},
charley:{story:"Born in Cleveland in 1879. He married Anna Jedlicka in 1904.",notes:"Confidence that Joseph is his father: very high, about 95%. Mother Antonie Smrt: about 95%.",sources:[cb,c80,w04,d43]},
"mary-1877":{story:"Joseph and Antonie's daughter, born in Cleveland in 1877. She appears in the 1880 census with her parents and baby brother Charles. She died of pneumonitis in 1881, at age 4, and was buried at Riverside.",notes:"Confidence that she is Joseph and Antonie Smrt's daughter: about 97% (birth record names both parents).",sources:[mb,dc("1880 census, Brecksville","M8MS-HDX"),dc("Cuyahoga County death record, 1881","F6NQ-CX3"),dc("Find a Grave index","QK1P-7MNN")]},
catharine:{story:"Listed at 17 in her parents' household in the 1870 census.",notes:"Confidence: high, about 90%. The 1870 census does not state relationships, so this rests on the household.",sources:[c70]},
christina:{story:"Listed at 12 in her parents' household in the 1870 census.",notes:"Confidence: high, about 90%. The 1870 census does not state relationships, so this rests on the household.",sources:[c70]},
"frank-1863":{story:"Born in Bohemia and in Cleveland by 1870. The 1880 census lists him with his widowed mother.",notes:"Confidence: very high, about 97%. His 1900 census gives an arrival year of 1872, which cannot be right because he was counted in Cleveland in 1870.",sources:[c70,dc("1900 census, Frank Fanta","MMZH-TZS"),fg]},
frank2:{story:"Son of Joseph and Antonie Kovarik.",notes:"Confidence: high, about 95%. Your chart says born about 1866; the 1900 and 1910 censuses show about 1886.",sources:[c00,c10]},
irwin:{story:"He married Vera Wuebker of Bay Village in 1936.",sources:[bay,wt]},
vera:{job:"Worked in the Bay High School guidance counselor's office",story:"Vera Anna Wuebker was in the first senior class to graduate in Bay Village, in 1927. Her father, Ernest Wuebker, was West Dover's first rural postman. She married Herb (Irwin) Fanta in 1936.",sources:[bay]},
ronald:{place:"Westlake, OH",story:"His 2015 obituary names him as the son of Irwin and Vera and the brother of Dr. Wayne Fanta. He was 72.",sources:[ron],flag:""},
wayne:{born:"Jan 13, 1939",died:"Dec 28, 2017",job:"Inventor on Procter & Gamble patents",story:"Wayne I. Fanta of Colerain Township, near Cincinnati, is named as inventor on Procter & Gamble patents for insecticide compounds from the 1970s, one of them shared with Joel I. Shulman. Tanner confirmed that Wayne worked at Procter & Gamble, as did his father Keith, so the patents are his. His obituary remembers him as a father of three and a grandfather of 15.",sources:[pat,pat2,way,ron,wt],flag:""},
"charles-sr":{born:"May 17, 1923",died:"Jan 27, 2009",place:"Died in Fairfield, OH",story:"His services were held at Arlington Memorial Gardens Chapel.",sources:[csr,anc]},
alma:{sources:[anc]},
"c-anderson":{sources:[fgc]},
"charles-jr":{born:"May 16, 1946",died:"Oct 24, 2016",place:"Born in Cincinnati, OH",story:"Chuck was a U.S. Army veteran and retired Cincinnati police officer. A friend wrote in his guest book that the two were hired as police cadets together in September 1964, and served together in the 311th Field Hospital and in Vietnam.",notes:"Portrait: Find a Grave contributor photo (memorial 174189685; name, Jr., 1946-2016 and Mount Healthy, OH burial match).",sources:[chuck,{t:"Find a Grave: Charles H. Rutledge Jr.",u:"https://www.findagrave.com/memorial/174189685"}]},
"anna-j":{story:"Born in Cleveland to Anton Jedlicka and Lillian Burda. She married Charles Fanta on May 2, 1904.",notes:"Confidence: very high, about 98%, from the 1904 marriage record.",sources:[w04]},
sherry:{story:"Sherrilyn, known as Sherri, was the first of three daughters of Roland and Billie Swanson. She died of cancer in 2005.",sources:[enq,chuck]}
};
// Rutledge line, checked against records on Dec 24, 2026.
const pen=dc("Civil War pension index card","QJDP-36L6"), h50=dc("1850 census, Claiborne Co., TN","MCDH-MBS"), c1880=dc("1880 census, Bryantsville, KY","MCCV-C7S"), m21=dc("1921 marriage record, Butler Co., OH","ZZBM-9CMM"), c40=dc("1940 census, Wellston, OH","KWF7-PWP"), m65=dc("1865 marriage record, Garrard Co., KY","Q2Q8-1PGV"), kd=dc("Kentucky death record","QVJ5-VBZX");
const rut={
"sarah-a":{notes:"Her death record names her father, Charles Asher.",sources:[sd,sg,a50,a60]},
"charles-asher":{notes:"Confidence that he is Sallie's father: above 95% (her death record and the 1850 census).",sources:[sd,a50]},
"sarah-asher":{notes:"Confidence that she is Sallie's mother: about 90% (1850 and 1860 censuses, which do not state relationships).",sources:[a50,a60]},
"benjamin-asher":{notes:"Confidence: about 90% (listed in the same household as Sallie in the 1850 census).",sources:[a50]},
"james-asher":{notes:"Confidence: about 90% (listed in the same household as Sallie in the 1850 census).",sources:[a50]},
"elizabeth-asher":{notes:"Confidence: about 90% (listed in the same household as Sallie in the 1850 census).",sources:[a50]},
"emma":{sources:[m40]},
"john-f":{notes:"The 1910 and 1920 censuses put his birth about 1898. Your chart showed 1887.",sources:[c10k,c20k]},
"charlene":{notes:"Confidence: above 95% (named as a sister in Charles Jr.'s obituary).",sources:[chuck]},
"margaret":{notes:"Confidence: above 95% (named as a sister in Charles Jr.'s obituary).",sources:[chuck]},
"roland":{notes:"Confidence: above 95% (Sherri's 2005 newspaper notice).",sources:[enq]},
"billie":{notes:"Confidence: above 95% (Sherri's 2005 newspaper notice).",sources:[enq]},
"jan":{notes:"Confidence: above 95% (Sherri's 2005 newspaper notice).",sources:[enq]},
"kris":{notes:"Confidence: above 95% (Sherri's 2005 newspaper notice).",sources:[enq]},
"alvin":{notes:"Confidence: above 95% (1930 and 1940 censuses).",sources:[c30,dc("1940 census, Wellston, OH","KWF7-PWL")]},
"jack":{notes:"Listed as Jackie in the 1940 census. Confidence: above 90% (Social Security file names William A. Rutledge and Alma A. Black).",sources:[dc("Social Security file","6K3W-7131"),c40]},
"albert-hall":{notes:"Confidence that they are Emma's parents: above 95% (1940 marriage record).",sources:[m40]},
"connie":{notes:"Confidence that they are Emma's parents: above 95% (1940 marriage record).",sources:[m40]},
"claude":{notes:"Confidence that he is Alma's father: above 95%. His parents come from his death record, about 90%.",sources:[dc("Ohio death record","XXSH-Z31"),c10o]},
"lessie":{notes:"Confidence: above 95% (1910 census and children's marriage records).",sources:[dc("1897 marriage record, Preble Co., OH","X8Z3-1V6"),c10o]},
"wm-black":{notes:"Confidence that they are Claude's parents: about 90% (his death record).",sources:[dc("Ohio death record","XXSH-Z31")]},
"carolyn":{notes:"Confidence that they are Claude's parents: about 90% (his death record).",sources:[dc("Ohio death record","XXSH-Z31")]},
"pearl":{notes:"Confidence: above 95% (1910 census lists the children of Claude and Lessie).",sources:[c10o]},
"raymond":{notes:"Confidence: above 95% (1910 census lists the children of Claude and Lessie).",sources:[c10o]},
"clara":{notes:"Confidence: above 95% (1910 census lists the children of Claude and Lessie).",sources:[c10o]},
"lillian":{notes:"Confidence: above 95% (1910 census lists the children of Claude and Lessie).",sources:[c10o]},
"mary-black":{notes:"Confidence: above 95% (1910 census lists the children of Claude and Lessie).",sources:[c10o]},
"ruby":{notes:"Confidence: above 95% (1910 census lists the children of Claude and Lessie).",sources:[c10o]},
"bertha":{notes:"Charles Anderson's later wife. Confidence: above 90%.",sources:[fgc,c20k]},
"charlie-pearl":{notes:"Confidence: above 95% (death record names both parents).",sources:[dc("Kentucky death record, 1915","NSWK-3X5")]},
"lois":{notes:"One census index spells the name Lanis. Confidence: about 90%.",sources:[c20k,dc("1930 census, Bourbon Co., KY","XMDK-G1T")]},
"millard":{notes:"Confidence: above 95% (marriage record names both parents).",sources:[dc("1943 marriage record, Scott Co., KY","Q2D4-Q2G4")]},
"lugenia":{notes:"Confidence: above 90% (1880 census, in Sallie's household with Charles).",sources:[c1880]},
"thomas-1872":{notes:"Confidence: above 90% (1880 census, in Sallie's household with Charles).",sources:[c1880]},
"john-r":{job:"Union soldier, Company B, 1st Tennessee Infantry",story:"He served in the 1st Tennessee Infantry (Union), which was organized at Camp Dick Robinson in Garrard County, Kentucky. He married Sallie Asher in that county in 1865. In 1887 she filed for a widow's pension on his service.",notes:"Confidence that the soldier and Sallie's husband are the same man: very high (pension card names Sallie M.).",sources:[pen,m65]},
"c-anderson":{notes:"Confidence that John R. and Sallie Asher are his parents: very high, about 99% (death record and 1880 census).",sources:[kd,c1880]},
"wm-arthur":{story:"Born August 16, 1900 in Garrard County, Kentucky. He married Alma Black in Butler County, Ohio in 1921.",notes:"Confidence that Charles Anderson and Millie are his parents: very high, about 99% (1921 marriage record names both).",sources:[m21]},
"charles-sr":{notes:"Confidence that William Arthur and Alma are his parents: about 95% (1940 census lists Charles, born about 1923 in Ohio, as their child).",sources:[c40]}
};
for(const [id,v] of Object.entries(rut))add[id]={...add[id],...v,sources:[...((add[id]||{}).sources||[]),...v.sources]};
const fam="The family left Bohemia about 1865 or 1866 and was in Cleveland by 1870: the youngest child was born in Bohemia about 1865. No ship record has been found yet.";
const moves={frank1:fam,"anna-s":fam,catharine:fam,christina:fam,"mary-h":fam,"barbara-p":fam,"frank-1863":fam,
joseph:"His 1900 census says he arrived in 1865 and his 1910 census says 1866. No ship record has been found yet.",
antonie:"Her 1900 census says she arrived in 1880. No ship record has been found yet.",
"antonie-s":"Born in Bohemia and married in Cuyahoga County in 1876, so she had arrived by then. No ship record has been found yet."};
// Ancestry record links open fully only with an Ancestry account.
const an=(t,c,r)=>({t:"Ancestry: "+t,u:"https://www.ancestry.com/search/collections/"+c+"/records/"+r});
const gb=an("Gail's 1939 baptism",60722,617623), y50=an("1950 census, Baldwin household",62308,131510217), dm=an("1931 church marriage",60722,619566), dr=an("WWII draft card",2238,40083234), ss=an("Social Security claim, 1957",60901,810574930), c20=an("1920 census, Chicago",6061,72757490), c30b=an("1930 census, Chicago",6224,84419672), sm=an("1907 marriage",2556,482958), w1=an("WWI draft card",6482,23139559), ssS=an("Social Security claim, 1952",60901,4347378), c80b=an("1880 census, McHenry",6742,21520621), eb=an("Esther's 1908 baptism",60722,196828), c30s=an("1930 census, Sandvik household",6224,84027023), od=an("1973 death certificate",60716,1907138), sw=an("1950 census, Swanson household",62308,225872657), tx=an("1945 Texas marriage record",9168,132330429);
const rb=an("Walter Swanson and son Roland, birth index",2545,150137848), rf=an("Find a Grave, Roland Walter Swanson",60525,51757948), wm=an("1918 marriage of Walter Swanson and Gertrude Lange",2556,703864), w00=an("1900 census, Swanson household",7602,11081853), w10=an("1910 census, Swanson household",7884,168827501), w30=an("1930 census, Walter Swanson",6224,84828124);
Object.assign(add,{
"gail":{notes:"Confidence that David and Esther are her parents: very high, about 99% (her baptism record names both, and the 1940 and 1950 censuses list her in their home).",sources:[gb,y50]},
"david":{story:"Born in Chicago in 1909. He married Esther Sandvik in Oak Park in 1931. By 1950 the family was living in Fort Wayne, Indiana.",notes:"Confidence that Sebre and Ethel are his parents: very high, about 97% (1920 and 1930 censuses).",sources:[dm,dr,ss,c20,c30b,y50]},
"esther":{story:"Born and baptized in Chicago in 1908. In 1930 she was a secretary, living with her parents.",notes:"Confidence that Otto and Mina are her parents: very high, about 99% (baptism record and 1930 census).",sources:[eb,c30s,dm]},
"sebre":{story:"Born in McHenry, Illinois, in 1877 and later lived in Chicago. His WWI draft card records gray hair and blue eyes.",notes:"Confidence that S. D. and Sara L. are his parents: about 92%. The 1880 census spells the son Seba, but the county and birth year match.",sources:[sm,w1,ssS,c80b,c20]},
"ethel":{sources:[sm,c20]},
"sd-baldwin":{sources:[c80b]},
"sara-l":{sources:[c80b]},
"otto":{notes:"Esther's father.",sources:[eb,c30s,od]},
"mina":{sources:[eb,c30s]},
"sherry":{sources:[sw]},
"billie":{notes:"Confidence that she is the Billie Jo Taylor who married in Texas in 1945: about 95% (the 1950 census shows Billie J., born in Texas, as Roland's wife).",sources:[tx,sw]},
"roland":{story:"Born in Chicago in 1922, the son of Walter Swanson and Gertrude Lange. He married Billie Jo Taylor in Texas in 1945. He died in Columbus, Ohio, in 1976.",notes:"Confirmed by his granddaughter Kelly. Records: Cook County birth index, 1930 and 1940 censuses, Find a Grave.",sources:[rb,rf,sw,tx]}
});
Object.assign(add,{
"walter-s":{story:"Born in Chicago in 1886 to a Swedish mother. At 13 he was working as a bank errand boy. In 1930 he was a salesman of bookbinding machines.",notes:"Confidence that Alice is his mother: very high, about 99% (1900 and 1910 censuses).",sources:[w00,w10,wm,w30]},
"gertrude-s":{sources:[wm,w30]},
"alice-s":{story:"Born in Sweden in August 1858. She came to America in 1880, and by 1900 she was raising six children on Craft Street in Chicago.",notes:"Her husband's name has not been found. The censuses spell her name Elice and Alice.",sources:[w00,w10]}
});
moves["alice-s"]="The 1900 census says she came from Sweden in 1880. No ship record has been found yet.";
// Cross-check against Ancestry, Dec 25, 2026.
const lw=an("Lessie Black death index, West Virginia",2568,2165283), jg={t:"Find a Grave: John R. Rutledge",u:"https://www.findagrave.com/memorial/144267775/john-r.-rutledge"};
const more=(id,v,src=[])=>{const o=add[id]||{};add[id]={...o,...v,notes:[o.notes,v.notes].filter(Boolean).join(" "),sources:[...(o.sources||[]),...src]}};
more("alma",{notes:"Her Find a Grave memorial spells her middle name Roberta. Records give both 1903 (Social Security) and 1904 (Find a Grave) for her birth."});
more("irwin",{notes:"The Ohio death record gives August 31, 1990."});
more("wayne",{notes:"Ohio birth and death records give his birth as January 13, 1939."});
more("ronald",{notes:"Confidence that Irwin and Vera are his parents: very high, about 99% (funeral home record and obituary index name both)."});
more("john-r",{notes:"His Tennessee birthplace comes from a Find a Grave memorial written by users, so treat it as unproven."},[jg]);
more("lessie",{notes:"Her parents' names come from the West Virginia death index, which lists C. D. Black as her spouse. Confidence: about 95%."},[lw]);
more("simon-fouts",{notes:"Named as Lessie's father in the death index. Confidence: about 95%."},[lw]);
more("stone-fouts",{notes:"The death index gives only her maiden name, Stone. Confidence: about 95%."},[lw]);
const jm=(add["anna-j"].sources||[]);
more("anton-j",{notes:"Named as Anna's father on her 1904 marriage record. Confidence: about 98%."},jm);
more("lillian-j",{notes:"Named as Anna's mother on her 1904 marriage record. Confidence: about 98%."},jm);
// Billie Jo Taylor's family, added Dec 25, 2026. Her father's name came from the family.
const t30=an("1930 census, Eslie Taylor household",6224,60809099), t40=an("1940 census, Mattie Taylor household",2442,159273826), tb=an("Texas birth index, Eslie Jeanne Taylor",8781,2408964);
more("billie",{notes:"Confidence that Eslie and Mattie Taylor are her parents: about 95% (family knowledge of her father's name, and the 1930 and 1940 censuses)."},[t30,t40]);
more("eslie-t",{job:"Motor mechanic for the state highway (1930)",story:"Born in Texas around 1900. In 1930 he was living on Ross Street in Taylor County with Mattie and their daughters.",notes:"Billie Jo's father. The 1930 census says both of his parents were born in Arkansas."},[t30]);
more("mattie-t",{story:"In 1940 she was heading the household in Abilene, with daughters including Billie Joe.",notes:"Her maiden name, Pearce, comes from daughter Eslie Jeanne's birth record."},[t30,t40,tb]);
for(const id of ["naomi-t","joyce-t","marye-t","zina-t"])more(id,{notes:"Listed as a daughter of Eslie and Mattie in the 1930 census."},[t30]);
more("eslie-jeanne",{notes:"Her birth record names Eslie Taylor and Mattie Elizabeth Pearce."},[t30,tb]);
// Immigrant ancestors, added Dec 25, 2026.
const g10=an("1910 census, Gertie Lange",7884,105423531), s10=an("1910 census, Selma Radtke",7884,105423526), o30=an("1930 census, Otto Sandvik",6224,84027032), m30=an("1930 census, Mina Sandvik",6224,84027050);
more("selma-l",{story:"Born in Germany. She came to America in 1885 and was living in Chicago by 1900. The 1910 census records her native language as German and says she had nine children.",notes:"Confidence that she is Gertrude's mother: about 95% (the 1900 and 1910 censuses show Gertrude with her, and brother Richard appears in Gertrude's 1930 home). Gertrude's father has not been identified."},[g10,s10,w30]);
more("gertrude-s",{notes:"Confidence that Selma Lange is her mother: about 95%."},[g10,s10]);
more("richard-l",{notes:"Gertrude's brother. The 1910 and 1930 censuses list him with her."},[g10,w30]);
more("walter-s",{notes:"The 1930 census says both of his parents were born in Sweden."});
more("otto",{notes:"The 1930 census says both of his parents were born in Norway. Their names have not been found."},[o30]);
more("mina",{notes:"The 1930 census says her father was born in Norway and her mother in Wisconsin."},[m30]);
moves["selma-l"]="The censuses say she came from Germany in 1885. No ship record or home town has been found yet.";
moves.otto="Otto was born in Illinois in 1885 to parents born in Norway. Their names and arrival date have not been found.";
moves.mina="Mina was born in Wisconsin to a Norwegian-born father. His name and arrival date have not been found.";
more("c-anderson",{notes:"His 1900 census household says his father was born in Tennessee and his mother in Kentucky."},[an("1900 census, Charles Rutledge household",7602,5087255)]);
// Dates added from linked Find a Grave memorials, Dec 25, 2026. Each is a family-linked memorial, so confidence is about 90%.
const F=(t,i)=>({t:"Find a Grave: "+t,u:"https://www.findagrave.com/memorial/"+i});
const FGN="Dates from a Find a Grave memorial linked to the family. Confidence: about 90%.";
more("bertha",{notes:FGN+" Her parents were Daniel Kaleb Oaks and Emma Powers Oaks."},[F("Bertha Isabel Oaks Rutledge",167744953)]);
more("lugenia",{notes:FGN+" The 1880 census lists her as Lugenia, age 10. The married name comes from her memorial."},[F("Lugenia Rutledge Graham",131968783)]);
more("thomas-1872",{story:"John Thomas Rutledge, called Thomas in the 1880 census, was born in 1872 and died at age 10. He is buried at Mount Olivet with his parents.",notes:FGN},[F("John Thomas Rutledge",144268055)]);
more("millard",{notes:"Portrait: Find a Grave contributor photo. "+FGN+" Charles Anderson and Bertha's son. He is buried in Crestlawn Memorial Gardens."},[F("Millard Calvin Rutledge",48125381)]);
more("sarah-a",{notes:"Her memorial gives her birthplace as Mercer County, Kentucky, which matches the Asher household in the 1850 Mercer County census."},[F("Sallie M. Asher Rutledge",122364983)]);
more("wm-lowe",{notes:"His birth date, June 24, 1878, comes from a Find a Grave memorial. Confidence: about 90%."},[F("William Lowe Rutledge",108100214)]);
more("lessie",{notes:"Her birth date and place come from her Find a Grave memorial, which also says she died in Middletown, Ohio. The West Virginia index above gives a different place for the same date, so her place of death is unsettled."},[F("Leslie Lee Fouts Black",167165466)]);
more("simon-fouts",{notes:"Dates from a Find a Grave memorial that lists Lessie as his daughter. Confidence: about 95%."},[F("Simon Fouts",60294808)]);
more("wm-black",{notes:"Name and dates from a Find a Grave memorial that lists Claude as his son. Confidence: about 90%."},[F("William F. Black",71619435)]);
more("carolyn",{notes:"Dates from a Find a Grave memorial that names her Caroline M. Black. The maiden name Williamson comes from Claude's death record. Confidence: about 90%."},[F("Caroline M. Black",127054419)]);
more("pearl",{notes:FGN+" The 1900 census gives May 1897 instead."},[F("Pearl Marie Black Turner",274224404)]);
more("raymond",{notes:FGN+" He was a minister, as his father was."},[F("Rev. Raymond Black",71619397)]);
more("clara",{notes:FGN},[F("Clara Black Sours",182552806)]);
more("ruby",{notes:FGN+" The 1910 census puts her birth in October 1907."},[F("Ruby Lucille Black Porter",176008419)]);
more("alma",{notes:"Her memorial gives her death as August 31, 1975, in Cincinnati, and her full married name as Alma Roberta Black Rutledge Ramseyer."},[F("Alma Roberta Black Rutledge Ramseyer",260729227)]);
more("wm-arthur",{notes:"His exact dates come from a Find a Grave memorial linked to Alma. Confidence: about 95%."},[F("William Rutledge",167300008)]);
more("alvin",{notes:"His birth and death places come from his Find a Grave memorial."},[F("Alvin John Rutledge",260729563)]);
more("esther",{notes:"Her baptism record and her grave memorial both give 1908 (the old chart said 1906). Her memorial gives her death as November 23, 2002, in Annapolis, Maryland. Confidence: about 95%."},[F("Esther L. Sandvik Baldwin",159530732)]);
more("mina",{story:"Born Mina Louise Larson in 1888, probably in Phillips, Wisconsin. She married Otto Sandvik in 1907 and lived in Chicago, then Fort Wayne, Indiana, where she died in 1983.",notes:"Confidence that Ludwig and Anna Larson are her parents: about 95%. The 1900 census lists Minnie L, age 11, with Ludwig and Anna, and her memorial links both.",sources:[]},[F("Mina Louise Larson Sandvik",179570599),an("1900 census, Ludwig Larson household",7602,63993783)]);
more("ludwig-l",{story:"Born February 17, 1859 in Sand, Nord-Odal, Hedmark, Norway. He came to the United States in 1883, married Anna in 1887, and was a mill laborer in Phillips, Wisconsin, in 1900. He was naturalized and had six children living with him. He died in Colfax, Wisconsin, at age 93.",notes:"Portrait: Find a Grave contributor photo. Confidence that he is Mina's father: about 95%. The 1900 census household includes her, and both of his parents were born in Norway.",sources:[]},[F("Ludwig Larson",126481898),an("1900 census, Ludwig Larson household",7602,63993783)]);
more("anna-b",{story:"Born in Colfax, Wisconsin, in 1867. She married Ludwig Larson in 1887 and died in Colfax in 1951.",notes:"Portrait: Find a Grave contributor photo. Confidence that she is Mina's mother: about 95%. The 1900 census names Anna as Ludwig's wife and Mina as their daughter."},[F("Anna Berntson Larson",126481899)]);
more("robert-sandvik",{notes:"Dates from a Find a Grave memorial that lists him as Otto and Mina's son and Esther's brother. He was a veteran. Confidence: about 95%."},[F("Robert Gerard Sandvik",120618541)]);
moves["ludwig-l"]="Born in Nord-Odal, Norway, in 1859. The 1900 census says he arrived in 1883 and became a citizen. He settled in Wisconsin. No ship record has been found yet.";
moves.mina="Mina was born in Wisconsin to a Norwegian-born father, Ludwig Larson, who arrived in 1883.";
FAMILY.forEach(p=>Object.assign(p,{story:"",sources:[]},add[p.id]||{},{migration:moves[p.id]||""}));
})();
