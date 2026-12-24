// Researched additions about relatives who have died. Sources are linked on each profile.
(function(){
const wt={t:"WikiTree: Fanta genealogy",u:"https://www.wikitree.com/genealogy/FANTA"};
const vav={t:"WikiTree: Vavřinec Fanta",u:"https://www.wikitree.com/wiki/Fanta-44"};
const cz={t:"Encyclopedia of Cleveland History: Czechs",u:"https://case.edu/ech/articles/c/czechs"};
const chuck={t:"Avance Funeral Home obituary and guest book",u:"https://www.avancefuneralhome.com/obituary/Charles-RutledgeJr/guest-book"};
const ron={t:"Cleveland.com obituary, 2015",u:"https://www.legacy.com/us/obituaries/cleveland/name/ronald-fanta-obituary?id=20431648"};
const way={t:"Frederick Funeral Home obituary",u:"https://www.frederickfh.com/obituary/6518237/print"};
const add={
vit:{story:"A WikiTree profile says Vít came from Ponědraž and married Alena, a widow in the village of Kolence, which made him stepfather to her son Vavřinec.",sources:[vav,wt],flag:"WikiTree shows Vít as the stepfather of Vavřinec (c. 1640–1700), who was Martin's father. That would make Vít Martin's step-grandfather, not his father."},
martin:{story:"WikiTree records Martin as a son of Vavřinec Fanta, with a brother Jiří who went by Lískovec.",sources:[vav],flag:"WikiTree puts Vavřinec Fanta between Vít and Martin. Please check."},
hlinsky:{born:"May 3, 1702",died:"Jan 2, 1759",place:"Born in Kolence, Bohemia",sources:[wt]},
frank1:{story:"Background on his adopted city, not on Frank himself: Cleveland had three Czech families in 1850 and 696 by 1870. The first arrivals of the 1850s lived on Hill, Cross and Commercial streets, in today's Flats.",sources:[cz]},
ronald:{place:"Westlake, OH",story:"His 2015 obituary names him as the son of Irwin and Vera and the brother of Dr. Wayne Fanta. He was 72.",sources:[ron],flag:""},
wayne:{born:"Jan 13, 1939",died:"Dec 28, 2017",story:"His obituary remembers him as a father of three and a grandfather of 15. His memorial was held at Groesbeck United Methodist Church in Cincinnati.",sources:[way,ron],flag:"Your chart says born 1933. The obituary says January 13, 1939, which also fits his parents' 1936 marriage."},
"charles-jr":{born:"May 16, 1946",died:"Oct 24, 2016",place:"Born in Cincinnati, OH",story:"Chuck was a U.S. Army veteran and retired Cincinnati police officer. A friend wrote in his guest book that the two were hired as police cadets together in September 1964, and served together in the 311th Field Hospital and in Vietnam.",sources:[chuck]},
sherry:{died:"2005",story:"Listed as Sherilyn (née Swanson) in her husband's obituary.",sources:[chuck]}
};
FAMILY.forEach(p=>Object.assign(p,{story:"",sources:[]},add[p.id]||{}));
})();
