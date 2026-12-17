// 西班牙语课程 · C1。课程唯一数据源：学习中心页面在构建时读取，复习页按需 import()。
// 字段见 source/espanol/_course/README.md。
export default {
  level: "C1", title: "高级", summary: "能读懂较长的书面语和文学片段，灵活使用复杂句式。",
  units: [
    {
      id: "c1-01", title: "虚拟式完成时", summary: "虚拟式现在完成时与过去完成时",
      learn: {
        grammar: {
          title: "虚拟式完成时变位",
          rows: [
            ["时态","hablar","comer","vivir"],
            ["现在完成时","haya hablado","haya comido","haya vivido"],
            ["过去完成时","hubiera hablado","hubiera comido","hubiera vivido"]
          ]
        },
        note: "虚拟式完成时 = haber 的虚拟式 + 过去分词。现在完成时（haya + 过去分词）用于主句为现在或将来、从句动作已完成：Espero que haya llegado（希望他已经到了）。过去完成时（hubiera + 过去分词）用于主句为过去，或表达对过去的遗憾、与过去事实相反的假设：Ojalá hubiera sabido（要是我当时知道就好了）。",
        vocab: [
          {"es":"esperar que + haya + 过去分词","zh":"希望(某人)已经…","ex":"Espero que hayas terminado."},
          {"es":"dudar que + haya + 过去分词","zh":"怀疑(某人)已经…","ex":"Dudo que haya llegado."},
          {"es":"ojalá + hubiera + 过去分词","zh":"要是当初……就好了","ex":"Ojalá hubiera estudiado más."},
          {"es":"es posible que + haya + 过去分词","zh":"可能已经…","ex":"Es posible que haya salido."},
          {"es":"no creo que + haya + 过去分词","zh":"我不认为已经…","ex":"No creo que lo haya hecho."},
          {"es":"si hubiera + 过去分词, habría + 过去分词","zh":"如果当时……，就会……了","ex":"Si lo hubiera sabido, habría ido."}
        ]
      },
      quiz: [
        {"type":"fill","q":"\"haber\"的yo虚拟式现在时是？","answer":"haya","explain":"haya是haber的虚拟式现在时"},
        {"type":"fill","q":"\"haber\"的yo虚拟式过去未完成时是？","answer":"hubiera","explain":"hubiera是haber的虚拟式过去未完成时"},
        {"type":"choice","q":"\"Ojalá hubiera venido\"中hubiera venido是？","options":["虚拟式现在完成时","虚拟式过去完成时","条件式","不定过去时"],"answer":1,"explain":"hubiera+pp=虚拟式过去完成时，表达对过去未实现的遗憾"},
        {"type":"fill","q":"\"我希望你已经完成了\"用西语虚拟式完成时？","answer":"Espero que hayas terminado","explain":"espero que + haya 的变位 + 过去分词：hayas terminado。","accept":["Espero que hayas terminado","Espero que hayas acabado"]},
        {"type":"choice","q":"\"Dudo que haya llegado\"中haya llegado为什么用虚拟式？","options":["因为 dudar 表示怀疑，要求虚拟式","因为 llegar 不规则","因为是过去时","因为 haber 只有虚拟式"],"answer":0,"explain":"dudar que 后接虚拟式；haya llegado 是虚拟式现在完成时。"}
      ]
    },
    {
      id: "c1-02", title: "间接引语高级", summary: "时态转换 · 引述动词 · 转述意图",
      learn: {
        grammar: {
          title: "间接引语时态转换规则",
          rows: [
            ["直接引语","间接引语（主句为过去时）","例句"],
            ["现在时","过去未完成时","“Voy.” → Dijo que iba."],
            ["过去未完成时","不变","“Iba.” → Dijo que iba."],
            ["不定过去时 / 现在完成时","过去完成时（口语也可不变）","“Fui.” → Dijo que había ido."],
            ["将来时","条件式","“Iré.” → Dijo que iría."],
            ["虚拟式现在时","虚拟式过去未完成时","“Quiero que vengas.” → Dijo que quería que vinieras."],
            ["命令式","虚拟式过去未完成时","“Ven.” → Me dijo que fuera."]
          ]
        },
        note: "主句动词是过去时（dijo、explicó）时，从句时态通常后移一步；主句是现在时（dice）时不变。同时要调整人称和时间词：mañana → al día siguiente，aquí → allí。一般疑问句转述用 si：¿Vienes? → Me preguntó si iba。常用引述动词：decir、explicar、preguntar、contestar、admitir、negar、insistir en。",
        vocab: [
          {"es":"decir que","zh":"说(引述)","ex":"Me dijo que vendría mañana."},
          {"es":"preguntar si","zh":"问是否","ex":"Me preguntó si tenía tiempo."},
          {"es":"admitir que","zh":"承认","ex":"Admitió que se había equivocado."},
          {"es":"negar que + subj.","zh":"否认","ex":"Negó que hubiera hecho algo malo."},
          {"es":"insistir en que + subj.","zh":"坚持要求","ex":"Insistió en que yo fuera."},
          {"es":"acusar a alguien de","zh":"指控某人","ex":"Lo acusaron de mentir."}
        ]
      },
      quiz: [
        {"type":"choice","q":"“Vengo mañana.” 转述成“他说……”，vengo 变成什么时态？","options":["现在时","不定过去时","过去未完成时","将来时"],"answer":2,"explain":"现在时 → 过去未完成时：Dijo que venía al día siguiente。"},
        {"type":"fill","q":"\"¿Tienes tiempo?\"转间接引语？","answer":"Me preguntó si tenía tiempo","explain":"一般疑问句转述用 si，tienes → tenía。","accept":["Me preguntó si tenía tiempo","Me pregunto si tenia tiempo"]},
        {"type":"choice","q":"\"Fui al cine\"转间接引语后fui变成？","options":["fue","había ido","iba","iría"],"answer":1,"explain":"不定过去时fui→过去完成时había ido"},
        {"type":"fill","q":"引述动词\"否认\"用西语？","answer":"negar","explain":"negar que+虚拟式=否认"},
        {"type":"choice","q":"\"Iré a la fiesta\"转间接引语？","options":["Dijo que irá","Dijo que iba","Dijo que iría","Dijo que ha ido"],"answer":2,"explain":"将来时→条件式：iré→iría"}
      ]
    },
    {
      id: "c1-03", title: "条件式复合句", summary: "Si从句三种类型 · 混合条件 · 省略结构",
      learn: {
        grammar: {
          title: "三种Si条件句",
          rows: [
            ["类型","si 从句","主句","例句"],
            ["事实、规律","现在时","现在时","Si llueve, el suelo se moja."],
            ["可能实现","现在时","将来时 / 命令式","Si llueve, me quedaré en casa."],
            ["与现在相反、可能性小","虚拟式过去未完成时","条件式","Si lloviera, me quedaría en casa."],
            ["与过去相反","虚拟式过去完成时","条件式完成时","Si hubiera llovido, me habría quedado en casa."],
            ["混合：过去条件，现在结果","虚拟式过去完成时","条件式","Si hubiera estudiado, ahora tendría trabajo."]
          ]
        },
        note: "si 后面永远不用将来时和条件式（不说 si lloverá）。条件也可以不用 si：de + 动词原形（De haberlo sabido, habría ido），或 a no ser que、con tal de que、siempre que + 虚拟式。",
        vocab: [
          {"es":"a no ser que + subj.","zh":"除非","ex":"Iré a no ser que llueva."},
          {"es":"con tal de que + subj.","zh":"只要","ex":"Vendré con tal de que me inviten."},
          {"es":"a condición de que + subj.","zh":"在…条件下","ex":"Te ayudaré a condición de que estudies."},
          {"es":"siempre y cuando + subj.","zh":"只要…就","ex":"Te lo presto siempre y cuando me lo devuelvas."},
          {"es":"de + 动词原形","zh":"如果……（不用 si）","ex":"De haberlo sabido antes, no habría venido."},
          {"es":"en caso de que + subj.","zh":"万一","ex":"En caso de que nieve, cancelaremos."}
        ]
      },
      quiz: [
        {"type":"choice","q":"\"Si estudio, apruebo\"属于哪种条件句？","options":["事实、规律","可能实现","与现在相反","与过去相反"],"answer":0,"explain":"si + 现在时 + 现在时 = 一般事实或规律。"},
        {"type":"choice","q":"“Si hubiera estudiado, habría aprobado” 中 hubiera estudiado 是什么形式？","answer":1,"explain":"与过去事实相反：si + 虚拟式过去完成时，主句用条件式完成时。","options":["虚拟式现在完成时","虚拟式过去完成时","条件式完成时","过去完成时"]},
        {"type":"choice","q":"\"a no ser que\"后面跟什么？","options":["直陈式","不定式","虚拟式","条件式"],"answer":2,"explain":"a no ser que+虚拟式=除非"},
        {"type":"fill","q":"不用 si，用 de + 动词原形说“要是早知道的话”：","answer":"De haberlo sabido","explain":"与过去相反时用 de + haber + 过去分词。","accept":["de haber sabido","de haberlo sabido antes"]},
        {"type":"choice","q":"混合条件\"如果当初学了，现在就会说\"怎么表达？","options":["Si estudiara, hablo","Si hubiera estudiado, hablaría","Si estudié, hablaré","Si estudiaba, hablaría"],"answer":1,"explain":"过去的条件用 hubiera + 过去分词，现在的结果用条件式。"}
      ]
    },
    {
      id: "c1-04", title: "高级被动与无人称", summary: "ser+pp · se被动 · 无人称se · 使役结构",
      learn: {
        grammar: {
          title: "被动语态对比",
          rows: [
            ["结构","例句","意思"],
            ["ser + 过去分词（+ por）","El libro fue escrito por Cervantes.","这本书是塞万提斯写的。"],
            ["se 被动（动词与主语数一致）","Se venden pisos. · Se vendió la casa.","出售公寓。· 房子卖掉了。"],
            ["无人称 se（第三人称单数）","Se vive bien en España.","在西班牙生活很舒服。"],
            ["无人称第三人称复数","Dicen que va a nevar.","听说要下雪。"],
            ["estar + 过去分词（状态）","La puerta está cerrada.","门关着。"],
            ["hacer / mandar + 动词原形（使役）","Mandé arreglar el coche.","我让人把车修了。"]
          ]
        },
        note: "ser + 过去分词强调动作和执行者，多见于书面语；se 被动更自然，不说出执行者，动词与后面的名词数一致：se vende un piso / se venden pisos。无人称 se 没有主语，动词用单数，相当于英语的 one。estar + 过去分词表示状态，不表示被动动作。",
        vocab: [
          {"es":"ser construido","zh":"被建造","ex":"La catedral fue construida en el siglo XIII."},
          {"es":"se espera que","zh":"预计(被动)","ex":"Se espera que llegue mañana."},
          {"es":"se sabe que","zh":"大家都知道","ex":"Se sabe que el ejercicio es bueno para la salud."},
          {"es":"se prohíbe + inf.","zh":"禁止","ex":"Se prohíbe fumar aquí."},
          {"es":"se permite + inf.","zh":"允许","ex":"Se permite aparcar aquí."},
          {"es":"estar + 过去分词","zh":"处于……状态","ex":"La tienda está cerrada."}
        ]
      },
      quiz: [
        {"type":"choice","q":"\"Se vendieron muchas casas\"中se的作用是？","options":["自反代词","被动标记","间接宾语","直接宾语"],"answer":1,"explain":"这是 se 被动：动词 vendieron 与复数名词 casas 一致。"},
        {"type":"fill","q":"\"禁止停车\"用无人称se？","answer":"Se prohíbe aparcar","explain":"se prohíbe + 动词原形 = 禁止……；告示上也常写 Prohibido aparcar。","accept":["Se prohíbe aparcar","Prohibido aparcar","se prohibe aparcar"]},
        {"type":"choice","q":"\"El edificio fue construido\"和\"Se construyó el edificio\"的区别？","options":["没有区别","前者可以用 por 点出执行者，更书面；后者更自然","前者更口语","后者强调执行者"],"answer":1,"explain":"ser + 过去分词可以接 por；se 被动不说执行者，更常用。"},
        {"type":"fill","q":"\"预计明天到达\"用se被动？","answer":"Se espera que llegue mañana","explain":"se espera que+虚拟式=预计"},
        {"type":"choice","q":"\"está cerrado\"和\"fue cerrado\"的区别？","options":["没区别","前者表状态，后者表动作","前者表动作，后者表状态","前者是现在时，后者是将来时"],"answer":1,"explain":"estar+pp=状态(关着)；ser+pp=被动动作(被关了)"}
      ]
    },
    {
      id: "c1-05", title: "书面语体与连接词", summary: "正式写作 · 学术连接词 · 段落结构",
      learn: {
        grammar: {
          title: "学术/正式连接词",
          rows: [
            ["类型","连接词","例句"],
            ["添加","además / asimismo / por añadidura","Asimismo, conviene revisar los datos."],
            ["转折","sin embargo / no obstante","No obstante, hay excepciones."],
            ["因果","por consiguiente / por lo tanto / en consecuencia","Por consiguiente, el plan se retrasó."],
            ["对比","en cambio / mientras que / a diferencia de","En cambio, otros estudios muestran lo contrario."],
            ["总结","en resumen / en conclusión / en definitiva","En conclusión, los datos confirman la hipótesis."],
            ["举例","por ejemplo / a modo de ejemplo","A modo de ejemplo, basta citar el caso de Chile."],
            ["强调","en particular / sobre todo","En particular, el sector tecnológico ha crecido."],
            ["让步","a pesar de (que) / pese a (que)","Pese a las dificultades, lo lograron."]
          ]
        },
        note: "书面语和口语差别很大。写作时少用 y、pero、entonces 串句子，改用更精确的连接词；不要用 el mismo / la misma 代替代词（说 revisé el informe y lo envié，不说 …y envié el mismo）。a pesar de que 接直陈式表示已知事实，接虚拟式表示假设或对方已知的情况。段落结构：主题句 → 展开 → 例证 → 小结。",
        vocab: [
          {"es":"no obstante","zh":"然而/不过(正式)","ex":"No obstante, el resultado fue positivo."},
          {"es":"por lo tanto","zh":"因此","ex":"Está lloviendo; por lo tanto, me quedo en casa."},
          {"es":"en resumen","zh":"总之/综上所述","ex":"En resumen, el proyecto es viable."},
          {"es":"a pesar de que","zh":"尽管(正式)","ex":"A pesar de que era difícil, lo logró."},
          {"es":"por añadidura","zh":"此外(正式)","ex":"El piso es caro; por añadidura, está lejos del centro."},
          {"es":"es menester","zh":"有必要(非常正式)","ex":"Es menester tomar medidas urgentes."}
        ]
      },
      quiz: [
        {"type":"choice","q":"哪个是\"然而\"的正式表达？","options":["pero","no obstante","también","porque"],"answer":1,"explain":"no obstante 是比 pero 更正式的“然而”。"},
        {"type":"fill","q":"\"因此\"的正式书面表达是？","answer":"por lo tanto","explain":"por lo tanto / por consiguiente，替代口语里的 así que、entonces。","accept":["por lo tanto","por consiguiente","en consecuencia","por tanto"]},
        {"type":"choice","q":"“A pesar de que era difícil, lo logró” 中为什么用直陈式 era？","options":["因为 a pesar de que 只能接直陈式","因为说的是已知事实","因为是过去时","因为主语相同"],"answer":1,"explain":"a pesar de que 接直陈式陈述事实；接虚拟式表示假设或不重要的已知信息。"},
        {"type":"fill","q":"\"综上所述\"用西语书面语？","answer":"en conclusión","explain":"en conclusión / en resumen / en definitiva。","accept":["en conclusión","en resumen","en definitiva","en conclusion"]},
        {"type":"choice","q":"学术写作中应避免什么？","options":["使用虚拟式","使用太多y和pero","使用连接词","使用长句"],"answer":1,"explain":"写作应避免过度使用简单连接词y/pero，改用sin embargo/por lo tanto等"}
      ]
    },
    {
      id: "c1-06", title: "高级语法综合", summary: "定语从句 · 副词从句 · 独立结构 · 同位语",
      learn: {
        grammar: {
          title: "高级从句结构",
          rows: [
            ["结构","例句","说明"],
            ["无先行词的 quien","Quien mucho abarca poco aprieta.","贪多嚼不烂（谚语）"],
            ["lo que（无先行词）","Lo que más me gusta es leer.","我最喜欢的是读书。"],
            ["lo cual（指代前句）","Me dijo que vendría, lo cual me sorprendió.","他说会来，这让我很意外。"],
            ["复合副动词","Habiendo terminado, se fue.","做完之后，他就走了。"],
            ["同位语","Madrid, la capital de España, …","马德里，西班牙的首都，……"],
            ["强调句","Fue en 1492 cuando Colón llegó a América.","正是在 1492 年，哥伦布到达了美洲。"],
            ["结果从句","Estaba tan cansado que se durmió.","他累得睡着了。"],
            ["方式从句","Habla como si lo supiera todo.","他说起话来好像什么都知道。"]
          ]
        },
        note: "复合副动词 habiendo + 过去分词表示先于主句完成的动作，作时间或原因状语。lo cual、lo que 可以指代前面整句话：Llegó tarde, lo cual molestó a todos。强调句用 ser + 被强调成分 + que / quien / cuando / donde。主语和谓语之间不加逗号：Quien trabaja mucho progresa。",
        vocab: [
          {"es":"lo que","zh":"…的事物(无先行词)","ex":"Lo que quiero es paz."},
          {"es":"quienquiera que + subj.","zh":"无论谁","ex":"Quienquiera que venga será bienvenido."},
          {"es":"dondequiera que + subj.","zh":"无论哪里","ex":"Dondequiera que vayas, te seguiré."},
          {"es":"cualquiera que + subj.","zh":"无论哪个","ex":"Cualquiera que sea la razón, hay que hablar."},
          {"es":"habiendo + 过去分词","zh":"……之后（复合副动词）","ex":"Habiendo comido, salimos."},
          {"es":"fue … quien","zh":"正是……（强调）","ex":"Fue él quien lo hizo."}
        ]
      },
      quiz: [
        {"type":"fill","q":"\"我最喜欢的是旅行\"用lo que？","answer":"Lo que más me gusta es viajar","explain":"lo que + 从句 = ……的东西。","accept":["Lo que más me gusta es viajar"]},
        {"type":"choice","q":"\"Habiendo terminado, se fue\"是什么结构？","options":["结果从句","复合副动词（独立结构）","被动语态","条件句"],"answer":1,"explain":"habiendo + 过去分词表示先于主句完成的动作。"},
        {"type":"fill","q":"\"无论谁\"用西语？","answer":"quienquiera que","explain":"quienquiera que+虚拟式=无论谁"},
        {"type":"choice","q":"\"lo cual\"指代什么？","options":["前面的名词","前面的整个从句","时间","原因"],"answer":1,"explain":"lo cual指代前面的整个句子内容"},
        {"type":"fill","q":"强调\"正是他做的\"用西语？","answer":"Fue él quien lo hizo","explain":"ser + 被强调成分 + quien / el que。","accept":["Fue él quien lo hizo","Fue él el que lo hizo"]}
      ]
    },
    {
      id: "c1-07", title: "西语文学入门", summary: "经典片段赏析 · 文学词汇 · 修辞手法",
      learn: {
        grammar: {
          title: "文学修辞手法",
          rows: [
            ["手法","西语名","例句","意思"],
            ["隐喻","Metáfora","Sus ojos son dos luceros.","她的眼睛是两颗明星。"],
            ["明喻","Símil","Es valiente como un león.","他像狮子一样勇敢。"],
            ["拟人","Personificación","El viento susurra.","风在低语。"],
            ["夸张","Hipérbole","Tengo un hambre que me muero.","我饿死了。"],
            ["反问","Pregunta retórica","¿Quién no quiere ser feliz?","谁不想幸福呢？"],
            ["排比","Paralelismo","Llegué, vi, vencí.","我来，我见，我征服。"],
            ["矛盾修辞","Oxímoron","Un silencio atronador.","震耳欲聋的沉默。"]
          ]
        },
        note: "西班牙语文学源远流长：塞万提斯的《堂吉诃德》被视为第一部现代小说；加西亚·马尔克斯的《百年孤独》是魔幻现实主义的代表作；博尔赫斯以迷宫、镜子和图书馆的意象闻名；聂鲁达的《二十首情诗和一首绝望的歌》流传极广。读原文时留意古旧用法和修辞。",
        vocab: [
          {"es":"hidalgo","zh":"小贵族、绅士（旧时）","ex":"Vivía un hidalgo de los de lanza en astillero."},
          {"es":"querencia","zh":"对某地的眷恋","ex":"Tiene querencia por su tierra."},
          {"es":"sobremesa","zh":"饭后闲聊时光","ex":"La sobremesa duró horas."},
          {"es":"madrugar","zh":"早起","ex":"A quien madruga, Dios le ayuda."},
          {"es":"atónito/a","zh":"目瞪口呆的","ex":"Se quedó atónito al verlo."},
          {"es":"entrañas","zh":"内心深处/五脏六腑","ex":"Me llega a las entrañas."}
        ]
      },
      quiz: [
        {"type":"choice","q":"\"Sus ojos son dos luceros\"用了什么修辞？","options":["明喻","隐喻","拟人","夸张"],"answer":1,"explain":"隐喻直接把眼睛说成星星，不用 como；用 como 的是明喻。"},
        {"type":"choice","q":"《堂吉诃德》的作者是谁？","answer":1,"explain":"Miguel de Cervantes，《堂吉诃德》（El Quijote）被视为第一部现代小说。","options":["博尔赫斯","塞万提斯","洛尔卡","加西亚·马尔克斯"]},
        {"type":"choice","q":"\"El viento susurra\"用了什么修辞？","options":["隐喻","拟人","夸张","反问"],"answer":1,"explain":"赋予风\"低语\"的人类行为=拟人"},
        {"type":"choice","q":"“Un silencio atronador” 用了什么修辞？","answer":1,"explain":"把相互矛盾的词放在一起：矛盾修辞（oxímoron）。","options":["夸张","矛盾修辞","明喻","拟人"]},
        {"type":"choice","q":"《百年孤独》的作者是？","options":["博尔赫斯","聂鲁达","加西亚·马尔克斯","塞万提斯"],"answer":2,"explain":"García Márquez，魔幻现实主义大师"}
      ]
    },
    {
      id: "c1-08", title: "C1综合挑战", summary: "高级语法 · 词汇 · 文化综合测试",
      learn: {
        grammar: {
          title: "C1核心语法总览",
          rows: [
            ["主题","关键点","例句"],
            ["虚拟式完成时","haya / hubiera + 过去分词","Ojalá lo hubiera sabido."],
            ["间接引语","时态后移","Dijo que iría(←iré)."],
            ["条件式复合","混合条件","Si hubiera estudiado, aprobaría ahora."],
            ["被动语态","ser + 过去分词 / se 被动","Se construyó en 1990."],
            ["书面连接词","sin embargo, por lo tanto","No obstante, el dato es claro."],
            ["复合副动词","habiendo + 过去分词","Habiendo comido, salió."],
            ["文学修辞","隐喻/明喻/拟人","Sus ojos son luceros."]
          ]
        },
        note: "这是课程的最后一个单元：把 C1 的语法、词汇和文化点放在一起复习。C1 水平意味着能读懂较长的书面文本和文学片段，理解新闻与讲座中的隐含意思，写结构清楚的正式文书，在专业讨论中灵活表达。之后可以多读原文、多听播客，向 C2 推进。",
        vocab: [
          {"es":"estar al tanto","zh":"了解/知情","ex":"Estoy al tanto de la situación."},
          {"es":"dar la talla","zh":"够格/有能力","ex":"No dio la talla para el puesto."},
          {"es":"no dar su brazo a torcer","zh":"固执己见","ex":"Mi abuelo no da su brazo a torcer."},
          {"es":"valer su peso en oro","zh":"非常珍贵","ex":"Esta amistad vale su peso en oro."},
          {"es":"ponerse las pilas","zh":"打起精神、加把劲","ex":"¡Ponte las pilas y estudia!"},
          {"es":"ahogarse en un vaso de agua","zh":"小题大做","ex":"Siempre se ahoga en un vaso de agua."}
        ]
      },
      quiz: [
        {"type":"choice","q":"\"Ojalá hubiera sabido\"用了什么时态？","options":["虚拟式现在完成时","虚拟式过去完成时","条件式完成时","不定过去时"],"answer":1,"explain":"hubiera+pp=虚拟式过去完成时"},
        {"type":"fill","q":"\"No obstante\"的意思？","answer":"然而/不过","explain":"正式连接词，相当于 sin embargo。","accept":["然而","不过","然而/不过","但是"]},
        {"type":"choice","q":"\"Habiendo terminado\"是什么结构？","options":["结果从句","复合副动词（独立结构）","条件从句","定语从句"],"answer":1,"explain":"habiendo + 过去分词表示先完成的动作。"},
        {"type":"fill","q":"成语\"小题大做\"用西语？","answer":"ahogarse en un vaso de agua","explain":"字面：淹死在一杯水里"},
        {"type":"choice","q":"C1水平应该能做什么？","options":["只会自我介绍","能读文学作品原文","只能点餐","只会说数字"],"answer":1,"explain":"C1是高级水平，可以阅读文学原著、参与专业讨论"}
      ]
    }
  ]
};
