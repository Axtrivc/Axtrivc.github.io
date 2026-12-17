// 西班牙语课程 · B2。课程唯一数据源：学习中心页面在构建时读取，复习页按需 import()。
// 字段见 source/espanol/_course/README.md。
export default {
  level: "B2", title: "中高级", summary: "能就熟悉的话题清楚地论证，写结构完整的正式邮件。",
  units: [
    {
      id: "b2-01", title: "虚拟式进阶I", summary: "否定/怀疑/情感/虚拟式过去未完成时",
      learn: {
        grammar: {
          title: "虚拟式过去未完成时(Imperfecto del Subjuntivo)",
          rows: [
            ["动词","yo","tú","él","nosotros","ellos"],
            ["hablar","hablara","hablaras","hablara","habláramos","hablaran"],
            ["comer","comiera","comieras","comiera","comiéramos","comieran"],
            ["vivir","viviera","vivieras","viviera","viviéramos","vivieran"],
            ["vosotros","hablarais","comierais","vivierais"]
          ]
        },
        note: "虚拟式过去未完成时由不定过去时第三人称复数去掉 -ron 再加词尾：hablaron → hablara，tuvieron → tuviera，fueron → fuera（ir 和 ser 同形）。用于与现在事实相反的假设、主句为过去时的虚拟式从句、委婉的请求（quisiera）。-ase、-iese 形式（hablase、comiese）含义相同，多见于西班牙。",
        vocab: [
          {"es":"si tuviera…, …-ría","zh":"如果我有……，我就会……","ex":"Si tuviera tiempo, viajaría."},
          {"es":"si fuera…, …-ría","zh":"如果我是……，我就会……","ex":"Si fuera rico, compraría una casa."},
          {"es":"como si + 虚拟式过去","zh":"好像……一样","ex":"Habla como si supiera todo."},
          {"es":"ojalá + 虚拟式过去","zh":"但愿……（不太可能实现）","ex":"Ojalá tuviera más tiempo."},
          {"es":"quisiera","zh":"我想要(礼貌)","ex":"Quisiera hablar con el director."},
          {"es":"quisiera pedirle","zh":"我想请您……（礼貌）","ex":"Quisiera pedirle un favor."}
        ]
      },
      quiz: [
        {"type":"fill","q":"\"hablar\"的yo虚拟式过去未完成时是？","answer":"hablara","explain":"-ar→-ara"},
        {"type":"choice","q":"\"Si fuera rico, compraría una casa\"是？","options":["真实条件","与现在事实相反的假设","过去事实","将来计划"],"answer":1,"explain":"si + 虚拟式过去未完成时 + 条件式：与现在事实相反或可能性很小。"},
        {"type":"fill","q":"\"comer\"的él虚拟式过去未完成时是？","answer":"comiera","explain":"-er→-iera"},
        {"type":"choice","q":"\"Como si tuviera\"中tuviera是什么？","options":["直陈式","虚拟式过去未完成时","不定式","将来时"],"answer":1,"explain":"como si+虚拟式过去未完成时=好像..."},
        {"type":"choice","q":"“Ojalá lloviera” 中 lloviera 是什么形式？","answer":1,"explain":"ojalá + 虚拟式过去未完成时：表示不太可能实现的愿望。","options":["直陈式过去未完成时","虚拟式过去未完成时","条件式","虚拟式现在时"]}
      ]
    },
    {
      id: "b2-02", title: "虚拟式进阶II", summary: "让步/时间/相对从句中的虚拟式",
      learn: {
        grammar: {
          title: "虚拟式高级用法",
          rows: [
            ["结构","例句","意思"],
            ["aunque + subj.","Aunque no me lo digas, lo sé.","就算你不告诉我，我也知道。"],
            ["cuando + subj.","Llámame cuando llegues.","你到了就给我打电话。"],
            ["por mucho que + subj.","Por mucho que estudie, no apruebo.","不管我怎么学都考不过。"],
            ["subj. + o no","Llueva o no, iré.","不管下不下雨，我都去。"],
            ["en caso de que + subj.","En caso de que necesites ayuda, llámame.","万一你需要帮助，就给我打电话。"],
            ["pase lo que pase","Pase lo que pase, estaré aquí.","不管发生什么，我都在这里。"]
          ]
        },
        note: "aunque 接虚拟式表示假设或说话人认为无关紧要的事，接直陈式表示事实。cuando 指将来时用虚拟式（cuando llegues），指习惯或过去时用直陈式（cuando llego / cuando llegué）。por mucho que、por más que 表示“不管多么……”。",
        vocab: [
          {"es":"por mucho que","zh":"不管怎么...","ex":"Por mucho que lo intente, no puedo."},
          {"es":"por más que","zh":"不管怎么……","ex":"Por más que corra, no lo alcanzo."},
          {"es":"aun cuando","zh":"即便","ex":"Aun cuando sea difícil, lo intentaré."},
          {"es":"sea como sea","zh":"无论如何","ex":"Sea como sea, vamos."},
          {"es":"en caso de que + subj.","zh":"万一","ex":"En caso de que necesites ayuda, llámame."},
          {"es":"pase lo que pase","zh":"不管发生什么","ex":"Pase lo que pase, te llamaré."}
        ]
      },
      quiz: [
        {"type":"choice","q":"\"Aunque llueva, iré\"中llueva为什么用虚拟式？","options":["因为 llover 不规则","因为表达的是假设","因为 aunque 后一律用虚拟式","因为主句是将来时"],"answer":1,"explain":"aunque + 虚拟式表示假设：即使下雨。说事实时用直陈式：Aunque llueve。"},
        {"type":"fill","q":"“不管多么努力”的开头用西语怎么说？","answer":"por mucho que","explain":"por mucho que / por más que + 虚拟式。","accept":["por mucho que","por más que","por mas que"]},
        {"type":"choice","q":"\"cuando llegues\"中llegues是？","options":["直陈式","虚拟式","不定式","命令式"],"answer":1,"explain":"cuando+虚拟式=当你(将来)...时"},
        {"type":"fill","q":"\"sea como sea\"意思是？","answer":"无论如何","explain":"sea como sea = 无论如何。","accept":["无论如何","不管怎样","不管怎么样"]},
        {"type":"choice","q":"\"en caso de que\"后面跟？","options":["直陈式","不定式","虚拟式","条件式"],"answer":2,"explain":"en caso de que+虚拟式=万一"}
      ]
    },
    {
      id: "b2-03", title: "高级过去时对比", summary: "四种过去时精确辨析",
      learn: {
        grammar: {
          title: "四种过去时对比",
          rows: [
            ["时态","用途","例句","时间词"],
            ["现在完成时","与现在有关的过去","He ido a España.","ya, nunca, alguna vez"],
            ["不定过去时","过去完成的动作","Fui a España el año pasado.","ayer, el año pasado, hace..."],
            ["过去未完成时","过去的状态/习惯","Cuando era niño, jugaba.","antes, siempre, cada día"],
            ["过去完成时","更早的过去","Cuando llegué, ya se había ido.","ya, cuando, todavía no"]
          ]
        },
        note: "四种过去时各司其职。现在完成时与现在相关：He comido（我吃过了，现在不饿）。不定过去时讲完成的事件：Comí a las dos（我两点吃的）。过去未完成时讲背景和进行中的动作：Comía cuando entró（他进来时我正在吃）。过去完成时讲更早的过去：Ya había comido（在那之前我已经吃过了）。",
        vocab: [
          {"es":"ya","zh":"已经","ex":"Ya he terminado."},
          {"es":"todavía no","zh":"还没","ex":"Todavía no he comido."},
          {"es":"hace … que","zh":"……已经有一段时间了","ex":"Hace tres años que estudio español."},
          {"es":"desde hace","zh":"从……以来（一直）","ex":"Desde hace un mes vivo aquí."},
          {"es":"antes de que + subj.","zh":"在...之前","ex":"Antes de que llegaras, me fui."},
          {"es":"después de que + subj.","zh":"在……之后（指将来）","ex":"Después de que comamos, saldremos."}
        ]
      },
      quiz: [
        {"type":"choice","q":"\"He ido a España\" 用了哪种时态？","options":["不定过去时","现在完成时","过去未完成时","过去完成时"],"answer":1,"explain":"He ido=现在完成时(haber的现在时+过去分词)"},
        {"type":"choice","q":"“去年我去了西班牙”用哪种过去时？","answer":1,"explain":"el año pasado 是已经结束的明确时间，用不定过去时：El año pasado fui a España。","options":["现在完成时","不定过去时","过去未完成时","过去完成时"]},
        {"type":"choice","q":"\"Cuando era niño, jugaba\" 用了哪种时态？","options":["不定过去时","现在完成时","过去未完成时","将来时"],"answer":2,"explain":"小时候的习惯/状态→过去未完成时"},
        {"type":"choice","q":"“Cuando llegué, ya se había ido” 中 se había ido 是什么时态？","answer":3,"explain":"había + 过去分词 = 过去完成时，表示“过去的过去”。","options":["现在完成时","不定过去时","过去未完成时","过去完成时"]},
        {"type":"choice","q":"\"Todavía no he comido\" 的意思是？","options":["我还没吃","我已经吃了","我正在吃","我不想吃"],"answer":0,"explain":"todavía no+现在完成时=还没..."}
      ]
    },
    {
      id: "b2-04", title: "陈述观点与辩论", summary: "opinar/creer/pensar+辩论技巧",
      learn: {
        grammar: {
          title: "表达观点的句式",
          rows: [
            ["结构","例句","意思"],
            ["En mi opinión, …","En mi opinión, hay que invertir en educación.","在我看来，应该投资教育。"],
            ["Creo que...","Creo que tienes razón.","我认为你说得对。"],
            ["Opino que...","Opino que debemos actuar.","我认为我们应该行动。"],
            ["Me parece que...","Me parece que es buena idea.","我觉得这是好主意。"],
            ["Desde mi punto de vista,...","Desde mi punto de vista, no es justo.","从我角度来看，这不公平。"],
            ["Por un lado…, por otro…","Por un lado es caro; por otro, dura mucho.","一方面它贵，另一方面它耐用。"]
          ]
        },
        note: "creer que、pensar que、opinar que 用于肯定句时后接直陈式（Creo que tienes razón），用于否定或表示怀疑时接虚拟式（No creo que tengas razón）。论证可以按这个顺序：表明立场 → 给出论据 → 举例 → 承认对方观点 → 总结。",
        vocab: [
          {"es":"tener razón","zh":"有道理/对","ex":"Tienes razón en eso."},
          {"es":"estar equivocado/a","zh":"错了","ex":"Estás equivocado."},
          {"es":"por ejemplo","zh":"例如","ex":"Por ejemplo, en España..."},
          {"es":"además","zh":"此外/而且","ex":"Además, es más barato."},
          {"es":"sin embargo","zh":"然而","ex":"Sin embargo, hay problemas."},
          {"es":"en conclusión","zh":"总之","ex":"En conclusión, debemos reflexionar."}
        ]
      },
      quiz: [
        {"type":"choice","q":"\"En mi opinión\" 的意思是？","options":["说实话","在我看来","顺便说说","突然想起"],"answer":1,"explain":"En mi opinión=在我看来/我的观点是"},
        {"type":"fill","q":"\"你认为呢？\"用西语？","answer":"¿Qué opinas?","explain":"opinar = 认为；也可以说 ¿Qué piensas?","accept":["¿Qué opinas?","¿Qué piensas?","¿Tú qué opinas?","que opinas"]},
        {"type":"choice","q":"\"No creo que...\" 后面跟什么？","options":["直陈式","虚拟式","不定式","条件式"],"answer":1,"explain":"否定形式的creer/opinar后用虚拟式"},
        {"type":"fill","q":"\"一方面...另一方面...\"用西语？","answer":"Por un lado... por otro lado...","explain":"por un lado…, por otro (lado)… 是论证常用的过渡。","accept":["Por un lado… por otro lado…","por un lado por otro lado","por un lado por otro"]},
        {"type":"choice","q":"\"Tienes razón\" 的意思是？","options":["你错了吗","你有道理","你认识路吗","你忙吗"],"answer":1,"explain":"tener razón=有道理/对的"}
      ]
    },
    {
      id: "b2-05", title: "定语从句进阶", summary: "que/cual/quien/donde/cuyo高级用法",
      learn: {
        grammar: {
          title: "关系代词对比",
          rows: [
            ["代词","用法","例句","意思"],
            ["que","通用","El libro que leí es bueno.","我读的那本书很好。"],
            ["el / la cual","介词后、补充说明","Madrid, en la cual viví dos años, es preciosa.","马德里——我在那里住过两年——很美。"],
            ["quien","只指人，常接介词","La chica con quien hablo es Ana.","和我说话的女孩是安娜。"],
            ["donde","地点","La ciudad donde nací es pequeña.","我出生的城市很小。"],
            ["cuyo / cuya","所属，与后面的名词一致","El alumno cuyo padre es médico…","父亲是医生的那个学生……"],
            ["lo que","指代整件事或抽象内容","Lo que quiero es paz.","我想要的是安宁。"]
          ]
        },
        note: "que 最通用。quien 只指人，有复数 quienes，在限定性从句中一般不作主语（说 la chica que habla，不说 la chica quien habla）。el cual 随先行词变成 la cual、los cuales、las cuales，多用于介词后和书面语。cuyo 与它后面的名词性数一致：cuyo hermano、cuya hermana。",
        vocab: [
          {"es":"el cual / la cual","zh":"……的那个（较正式）","ex":"Es un tema sobre el cual hay mucho debate."},
          {"es":"donde","zh":"...的地方(关系代词)","ex":"La casa donde vivo es grande."},
          {"es":"cuyo / cuya","zh":"其...(所属关系)","ex":"El hombre cuya hija estudia aquí..."},
          {"es":"lo que","zh":"...的事物(无先行词)","ex":"Lo que más me gusta es leer."},
          {"es":"quienquiera que + subj.","zh":"无论谁","ex":"Quienquiera que venga será bienvenido."},
          {"es":"dondequiera que + subj.","zh":"无论哪里","ex":"Dondequiera que vayas, te seguiré."}
        ]
      },
      quiz: [
        {"type":"choice","q":"\"Lo que quiero\" 中 lo que 指代什么？","options":["特定名词","前面的句子/抽象概念","一个人","一个地方"],"answer":1,"explain":"lo que=无先行词的关系代词，指代前面内容或抽象概念"},
        {"type":"fill","q":"\"...的地方\"用西语关系代词？","answer":"donde","explain":"donde=地点关系代词"},
        {"type":"choice","q":"\"cuyo\" 后面的名词要怎样？","options":["加冠词","保持性数一致","用复数","用虚拟式"],"answer":1,"explain":"cuyo与后面名词保持性数一致：cuyo hermano(阳)/cuya hermana(阴)"},
        {"type":"fill","q":"\"无论谁\"用西语？","answer":"quienquiera que","explain":"quienquiera que+虚拟式=无论谁"},
        {"type":"choice","q":"\"el cual\" 比 \"que\" 多了什么特点？","options":["不能指人","有性数变化，可以接在介词后","只能指物","更口语化"],"answer":1,"explain":"el cual 随先行词变化（la cual、los cuales……），常接在介词后，语体更正式。"}
      ]
    },
    {
      id: "b2-06", title: "命令式与否定命令", summary: "tú/usted/nosotros命令式",
      learn: {
        grammar: {
          title: "命令式变位(Imperativo)",
          rows: [
            ["动词","tú(你)","usted(您)","nosotros(我们)","vosotros(你们)"],
            ["hablar","habla","hable","hablemos","hablad"],
            ["comer","come","coma","comamos","comed"],
            ["vivir","vive","viva","vivamos","vivid"],
            ["不规则(ir)","ve","vaya","vamos","id"],
            ["不规则(ser)","sé","sea","seamos","sed"],
            ["不规则(tener)","ten","tenga","tengamos","tened"],
            ["不规则(venir)","ven","venga","vengamos","venid"]
          ]
        },
        note: "否定命令式一律是 no + 虚拟式现在时：No hables（你别说），No coma（您别吃）。肯定命令式中，tú 的形式多与陈述式第三人称单数同形（habla、come），usted 用虚拟式（hable）。宾语代词在肯定命令式后连写，必要时加重音符号：Dime（告诉我），Dáselo（把它给他）；否定命令式中代词放在动词前：No me lo digas。",
        vocab: [
          {"es":"dime","zh":"告诉我","ex":"Dime la verdad."},
          {"es":"dámelo","zh":"给我(它)","ex":"Dámelo ahora."},
          {"es":"no te preocupes","zh":"别担心","ex":"No te preocupes por eso."},
          {"es":"ven aquí","zh":"过来","ex":"Ven aquí, por favor."},
          {"es":"hazlo","zh":"做(它)","ex":"Hazlo de inmediato."},
          {"es":"siéntate","zh":"坐下","ex":"Siéntate, por favor."}
        ]
      },
      quiz: [
        {"type":"fill","q":"\"hablar\"的tú命令式(肯定)是？","answer":"habla","explain":"tú 的肯定命令式与陈述式第三人称单数同形：habla、come、vive。"},
        {"type":"choice","q":"否定命令式\"No hables\"中hables是什么？","options":["直陈式","虚拟式现在时","不定式","命令式"],"answer":1,"explain":"否定命令=No+虚拟式现在时"},
        {"type":"fill","q":"\"ir\"的usted命令式是？","answer":"vaya","explain":"ir→vaya(不规则usted命令式)"},
        {"type":"choice","q":"\"Dime\" 中代词me在什么位置？","options":["动词前面","动词后面连写","句末","任意位置"],"answer":1,"explain":"肯定命令式中代词在动词后连写：di+me→dime"},
        {"type":"fill","q":"\"你别吃\"用西语？","answer":"No comas","explain":"no + 虚拟式现在时：comer → no comas。","accept":["No comas"]}
      ]
    },
    {
      id: "b2-07", title: "高级词汇与成语", summary: "常用习语/成语/高级表达",
      learn: {
        grammar: {
          title: "常用成语与习语(Locuciones)",
          rows: [
            ["习语","意思","例句"],
            ["echar de menos","想念","Echo de menos a mi familia."],
            ["dar una vuelta","散步、兜一圈","Vamos a dar una vuelta por el parque."],
            ["no tener sentido","没有道理、没意义","No tiene sentido lo que dices."],
            ["valer la pena","值得","Vale la pena intentarlo."],
            ["a pesar de","尽管","A pesar del frío, salí."],
            ["dar pie a","引起、给……机会","Eso dio pie a un malentendido."],
            ["hacer como si + subj.","装作……","Hace como si no me viera."],
            ["ponerse de acuerdo","达成一致","Al final nos pusimos de acuerdo."]
          ]
        },
        note: "习语要整块记，不能逐词翻译。echar de menos 在西班牙常用，拉美多说 extrañar。estar de acuerdo 是“同意”（状态），ponerse de acuerdo 是“谈妥、达成一致”（过程）。darse cuenta de 是“意识到”。",
        vocab: [
          {"es":"echar de menos","zh":"想念","ex":"Echo de menos a mis amigos."},
          {"es":"dar una vuelta","zh":"散步、兜一圈","ex":"¿Damos una vuelta?"},
          {"es":"valer la pena","zh":"值得","ex":"Vale la pena ver esta película."},
          {"es":"hacer como si","zh":"装作……","ex":"Hizo como si no lo supiera."},
          {"es":"ponerse de acuerdo","zh":"达成一致","ex":"No conseguimos ponernos de acuerdo."},
          {"es":"darse cuenta de","zh":"意识到","ex":"Me di cuenta de mi error."},
          {"es":"tener lugar","zh":"发生","ex":"El accidente tuvo lugar ayer."},
          {"es":"en resumidas cuentas","zh":"总而言之","ex":"En resumidas cuentas, aprobó."}
        ]
      },
      quiz: [
        {"type":"fill","q":"\"想念\"用西语习语？","answer":"echar de menos","explain":"echar de menos（西班牙常用），拉美多说 extrañar。","accept":["echar de menos","extrañar"]},
        {"type":"choice","q":"\"valer la pena\" 的意思是？","options":["很贵","没有价值","值得","浪费时间"],"answer":2,"explain":"valer la pena=值得(做某事)"},
        {"type":"fill","q":"\"达成一致\"用西语？","answer":"ponerse de acuerdo","explain":"ponerse de acuerdo con alguien=与某人达成一致"},
        {"type":"choice","q":"\"Me di cuenta\" 的意思是？","options":["我跑了","我意识到了","我睡着了","我起床了"],"answer":1,"explain":"darse cuenta de=意识到"},
        {"type":"fill","q":"\"总而言之\"用西语？","answer":"en resumidas cuentas","explain":"en resumidas cuentas=总而言之/简而言之"}
      ]
    },
    {
      id: "b2-08", title: "写作与邮件", summary: "书信格式/正式邮件/连接词/段落结构",
      learn: {
        grammar: {
          title: "正式邮件/书信结构",
          rows: [
            ["部分","西语表达","中文"],
            ["称呼","Estimado/a Sr./Sra. + 姓","尊敬的...先生/女士"],
            ["开场白","Le escribo para... / En referencia a...","我写信给您是为了.../关于..."],
            ["正文","Por un lado... Por otro lado...","一方面...另一方面..."],
            ["请求","Le agradecería que me enviara… / ¿Podría…?","如能……，我将不胜感激"],
            ["结尾","Atentamente / Un cordial saludo","此致 / 顺颂商祺"],
            ["署名","Nombre + 联系方式","姓名+联系方式"]
          ]
        },
        note: "正式邮件用 usted。称呼后用冒号：Estimada Sra. García:。段落结构：说明来意 → 展开 → 提出请求 → 致谢与结尾。agradecer que 后接虚拟式：Le agradecería que me respondiera。",
        vocab: [
          {"es":"Estimado/a","zh":"尊敬的(信函)","ex":"Estimada Sra. García:"},
          {"es":"Le escribo para","zh":"我写信给您是为了","ex":"Le escribo para solicitar información."},
          {"es":"Quedamos a la espera","zh":"期待回复","ex":"Quedamos a la espera de su respuesta."},
          {"es":"adjunto/a","zh":"附件","ex":"Adjunto encontrará mi currículum."},
          {"es":"Atentamente","zh":"此致（正式结尾）","ex":"Atentamente, Juan López."},
          {"es":"Saludos cordiales","zh":"诚挚问候（稍轻松）","ex":"Saludos cordiales, Ana."}
        ]
      },
      quiz: [
        {"type":"fill","q":"正式信函结尾常用的“此致”用西语怎么说？","answer":"Atentamente","explain":"Atentamente 是最常见的正式结尾。"},
        {"type":"choice","q":"\"Le escribo para...\" 用了哪种人称？","options":["tú(你)","usted(您)","nosotros(我们)","ellos(他们)"],"answer":1,"explain":"le 是 usted 的间接宾语代词，用于正式场合。"},
        {"type":"fill","q":"“随信附上”用西语形容词怎么说？","answer":"adjunto","explain":"adjunto/a：Adjunto mi currículum（随信附上我的简历）。","accept":["adjunto","adjunta"]},
        {"type":"choice","q":"\"Saludos cordiales\" 的意思是？","options":["你好","诚挚问候","谢谢","再见"],"answer":1,"explain":"Saludos cordiales=诚挚问候(正式邮件结尾)"},
        {"type":"fill","q":"\"尊敬的加西亚女士\"用西语开头？","answer":"Estimada Sra. García","explain":"Estimada Sra. + 姓氏，后面加冒号。","accept":["Estimada Sra. García","Estimada señora García"]}
      ]
    }
  ]
};
