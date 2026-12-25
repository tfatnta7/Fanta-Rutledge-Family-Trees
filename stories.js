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
const add={
"frank-sr":{story:"Named in Beroun baptism records of 1849 and 1856 as the father of Frank (František). He was a journeyman miller in Unhošť and had died by 1849.",sources:[b49,b56]},
"anna-sima":{story:"Named in Beroun baptism records as Frank's mother, born Šíma, from Rokycany. She had died by 1856.",sources:[b49,b56]},
spirek:{story:"Named in Beroun baptism records as Anna Spirek's father. The 1849 entry calls him a resident of Beroun; the 1856 entry calls him a farmer or estate manager there.",sources:[b49,b56]},
katerina:{story:"Named in Beroun baptism records as Anna Spirek's mother, born Kočí, from Trubín, near Beroun. She had died by 1849.",sources:[b49,b56]},
"mary-h":{story:"She was baptized Marie in Beroun on September 2, 1856, the day she was born, at house No. 96 in the town. Her Ohio death record names Frank Fanta and Anna Spirek as her parents and gives her birth date as September 5.",sources:[b56,dc("Ohio death record","X6G7-ZFM")]},
"barbara-p":{story:"Her Ohio death record names Frank Fanta and Anna Spirek as her parents, which makes her Joseph's sister.",sources:[dc("Ohio death record","XZ8R-8L5")]},
vit:{story:"A WikiTree profile says Vít came from Ponědraž and married Alena, a widow in the village of Kolence, which made him stepfather to her son Vavřinec.",sources:[vav,wt],flag:"WikiTree shows Vít as the stepfather of Vavřinec (c. 1640–1700), who was Martin's father. That would make Vít Martin's step-grandfather, not his father."},
martin:{story:"WikiTree records Martin as a son of Vavřinec Fanta, with a brother Jiří who went by Lískovec.",sources:[vav],flag:"WikiTree puts Vavřinec Fanta between Vít and Martin. Please check."},
hlinsky:{born:"May 3, 1702",died:"Jan 2, 1759",place:"Born in Kolence, Bohemia",sources:[wt],flag:"The family chart shows Frank (born about 1813) as his son. Beroun baptism records name Frank's father as František Fanta of Unhošť, so that link was removed. No connection between the two lines has been found."},
frank1:{story:"Beroun baptism records show him as a journeyman miller and groats maker in 1849, and a master miller and burgher of the town by 1856. In his adopted city, Cleveland had three Czech families in 1850 and 696 by 1870.",sources:[b49,b56,cz,fg]},
"anna-s":{story:"Born Anna Špírek, daughter of František Špírek and Kateřina Kočí. A Find a Grave family listing gives her dates as 1825–1903, which agrees with the family chart.",sources:[b49,b56,fg]},
joseph:{died:"Feb 18, 1937",story:"He was born in Beroun on February 22, 1849, at house No. 29 in the Pilsen suburb, and baptized the next day. His Ohio death record names Frank Fanta and Anna (spelled Spisek there) as his parents, gives his birth date as February 24, and shows he died in Lakewood, Ohio.",sources:[b49,dc("Ohio death record","XZDG-BXD"),jos,fg]},
frank2:{sources:[fg],flag:"Censuses list a son named Frank in Joseph's household, so this link may well be right. His birth year and birthplace are not confirmed. Joseph also had a brother Frank (1863–1953), who is a different man."},
irwin:{story:"He married Vera Wuebker of Bay Village in 1936.",sources:[bay,wt],flag:"Your chart says he died Aug 31, 1990. WikiTree says Sep 2, 1990. Please check."},
vera:{job:"Worked in the Bay High School guidance counselor's office",story:"Vera Anna Wuebker was in the first senior class to graduate in Bay Village, in 1927. Her father, Ernest Wuebker, was West Dover's first rural postman. She married Herb (Irwin) Fanta in 1936.",sources:[bay]},
ronald:{place:"Westlake, OH",story:"His 2015 obituary names him as the son of Irwin and Vera and the brother of Dr. Wayne Fanta. He was 72.",sources:[ron],flag:""},
wayne:{born:"Jan 13, 1939",died:"Dec 28, 2017",job:"Inventor on Procter & Gamble patents",story:"Wayne I. Fanta of Colerain Township, near Cincinnati, is named as inventor on Procter & Gamble patents for insecticide compounds from the 1970s, one of them shared with Joel I. Shulman. The match to this Wayne rests on his name and the Cincinnati area. His obituary remembers him as a father of three and a grandfather of 15.",sources:[pat,pat2,way,ron,wt],flag:"Your chart says born 1933. His obituary and WikiTree both say January 13, 1939, which also fits his parents' 1936 marriage."},
"charles-sr":{born:"May 17, 1923",died:"Jan 27, 2009",place:"Died in Fairfield, OH",story:"His services were held at Arlington Memorial Gardens Chapel.",sources:[csr,anc],flag:"With a birth date of May 17, 1923, he would have been 16 at the March 1940 marriage. Please check the marriage date."},
alma:{sources:[anc],flag:"A record index spells her name Alma Alberta Black. Your chart says Alma Roberta Black. Please check."},
"c-anderson":{sources:[fgc],flag:"Find a Grave also records a later marriage to Bertha Isabel Oaks on Apr 20, 1911, in Lincoln County, KY, with children. It is not on your chart."},
"charles-jr":{born:"May 16, 1946",died:"Oct 24, 2016",place:"Born in Cincinnati, OH",story:"Chuck was a U.S. Army veteran and retired Cincinnati police officer. A friend wrote in his guest book that the two were hired as police cadets together in September 1964, and served together in the 311th Field Hospital and in Vietnam.",sources:[chuck]},
sherry:{died:"2005",story:"Listed as Sherilyn (née Swanson) in her husband's obituary.",sources:[chuck]}
};
FAMILY.forEach(p=>Object.assign(p,{story:"",sources:[]},add[p.id]||{}));
})();
