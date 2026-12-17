// 西班牙语课程 · A2。课程唯一数据源：学习中心页面在构建时读取，复习页按需 import()。
// 字段见 source/espanol/_course/README.md。
export default {
  level: "A2", title: "基础", summary: "能谈论日常生活、讲述过去的经历、说出将来的打算。",
  units: [
    {
      id: "a2-01", title: "不规则现在时动词", summary: "ser/ir/tener/estar/hacer/poner",
      learn: {
        grammar: {
          title: "不规则动词现在时变位",
          rows: [
            ["动词","yo","tú","él","nosotros","ellos"],
            ["ser(是)","soy","eres","es","somos","son"],
            ["ir(去)","voy","vas","va","vamos","van"],
            ["tener(有)","tengo","tienes","tiene","tenemos","tienen"],
            ["estar(在)","estoy","estás","está","estamos","están"],
            ["hacer(做)","hago","haces","hace","hacemos","hacen"],
            ["poner(放)","pongo","pones","pone","ponemos","ponen"],
            ["venir(来)","vengo","vienes","viene","venimos","vienen"],
            ["querer(想)","quiero","quieres","quiere","queremos","quieren"],
            ["poder(能)","puedo","puedes","puede","podemos","pueden"],
            ["saber(知道)","sé","sabes","sabe","sabemos","saben"]
          ]
        },
        note: "这些高频动词都不规则。tener、poner、hacer、venir、salir 的 yo 形式带 -g-：tengo、pongo、hago、vengo、salgo。querer、tener、venir 变 e→ie，poder 变 o→ue（nosotros 不变：podemos）。ser 和 ir 的现在时完全不同（soy / voy），到不定过去时才同形（fui）。",
        vocab: [
          {"es":"tengo que + inf.","zh":"我必须...","ex":"Tengo que estudiar."},
          {"es":"quiero + inf.","zh":"我想...","ex":"Quiero comer."},
          {"es":"puedo + inf.","zh":"我能...","ex":"Puedo ayudarte."},
          {"es":"¿puedes...?","zh":"你能...吗？","ex":"¿Puedes abrir la puerta?"},
          {"es":"estoy + 形容词/gerundio","zh":"我处于...状态","ex":"Estoy cansado."},
          {"es":"hace + 天气词","zh":"天气...","ex":"Hace frío."}
        ]
      },
      quiz: [
        {"type":"choice","q":"\"ir\"动词yo的变位是？","options":["soy","voy","hago","vengo"],"answer":1,"explain":"ir的yo变位是voy"},
        {"type":"fill","q":"\"tener\"的yo变位是？","answer":"tengo","explain":"tener→tengo(加g)"},
        {"type":"choice","q":"\"poder\"的yo变位是？","options":["podo","puedo","podes","puedes"],"answer":1,"explain":"poder 词根 o→ue：puedo、puedes，nosotros 不变：podemos。"},
        {"type":"fill","q":"\"hacer\"的yo变位是？","answer":"hago","explain":"hacer 的 yo 形式是 hago（c 变 g）。"},
        {"type":"choice","q":"\"Estoy cansado\" 的意思是？","options":["我很饿","我很累","我很忙","我很高兴"],"answer":1,"explain":"estar + 形容词表示状态：estoy cansado（我累了）。"}
      ]
    },
    {
      id: "a2-02", title: "购物与比较级", summary: "más/menos/tan...como/名词性数一致",
      learn: {
        grammar: {
          title: "比较级结构",
          rows: [
            ["结构","例句","意思"],
            ["más + adj. + que","Madrid es más grande que Barcelona.","马德里比巴塞罗那大。"],
            ["menos + adj. + que","Este libro es menos caro que aquel.","这本书没有那本贵。"],
            ["tan + adj. + como","Ella es tan alta como yo.","她和我一样高。"],
            ["tanto/a + n. + como","Tengo tanto dinero como tú.","我钱和你一样多。"],
            ["mejor que","Este es mejor que aquel.","这个比那个好。"],
            ["peor que","Hoy me siento peor que ayer.","我今天比昨天更难受。"],
            ["mayor que","Mi hermano es mayor que yo.","我哥哥比我大。"]
          ],
          note: "比较级里的形容词照样与名词性数一致：estos zapatos son más caros、esta falda es más cara。bueno、malo 的比较级是 mejor、peor，前面不再加 más。mayor、menor 多用于年龄。"
        },
        note: "形容词比较级中，形容词要与比较的名词保持性数一致：más caros(阳性复数)/más cara(阴性单数)。mejor/peor本身就是比较级形式，不加más。mayor/menor用于年龄和大小。",
        vocab: [
          {"es":"barato / caro","zh":"便宜/贵的","ex":"Esta camiseta es barata."},
          {"es":"grande / pequeño","zh":"大/小的","ex":"La casa es muy grande."},
          {"es":"¿cuánto cuesta?","zh":"多少钱？","ex":"¿Cuánto cuesta este libro?"},
          {"es":"la talla","zh":"尺码","ex":"¿Qué talla usas?"},
          {"es":"el descuento","zh":"折扣","ex":"Hay un 20% de descuento."},
          {"es":"¿lo tienen en…?","zh":"有……（颜色、尺码）的吗？","ex":"¿Lo tienen en rojo?"}
        ]
      },
      quiz: [
        {"type":"fill","q":"“比……更……”用西语怎么说？","answer":"más ... que","explain":"más + 形容词 + que：Madrid es más grande que Sevilla。","accept":["más que","más ... que","mas que"]},
        {"type":"choice","q":"\"一样高\"用西语怎么说？","options":["más alta que","menos alta que","tan alta como","muy alta que"],"answer":2,"explain":"tan+形容词+como=一样..."},
        {"type":"choice","q":"“¿Cuánto cuesta?” 的意思是？","answer":1,"explain":"¿Cuánto cuesta? = 多少钱？","options":["几点了？","多少钱？","有多远？","要多久？"]},
        {"type":"choice","q":"\"mejor\" 用的时候前面需要加 más 吗？","options":["需要","不需要，mejor本身是比较级","加不加都行","看情况"],"answer":1,"explain":"mejor/peor本身已经是bueno/malo的比较级"},
        {"type":"choice","q":"\"tan inteligente como\" 的意思是？","options":["比...更聪明","不如...聪明","和...一样聪明","非常聪明"],"answer":2,"explain":"tan+adj+como=和...一样"}
      ]
    },
    {
      id: "a2-03", title: "不定过去时", summary: "Pretérito Indefinido规则与不规则变位",
      learn: {
        grammar: {
          title: "不定过去时变位",
          rows: [
            ["动词","yo","tú","él","nosotros","ellos"],
            ["hablar(ar→-é)","hablé","hablaste","habló","hablamos","hablaron"],
            ["comer(er→-í)","comí","comiste","comió","comimos","comieron"],
            ["vivir(ir→-í)","viví","viviste","vivió","vivimos","vivieron"],
            ["ir(不规则)","fui","fuiste","fue","fuimos","fueron"],
            ["ser(不规则)","fui","fuiste","fue","fuimos","fueron"],
            ["hacer(不规则)","hice","hiciste","hizo","hicimos","hicieron"],
            ["tener(不规则)","tuve","tuviste","tuvo","tuvimos","tuvieron"],
            ["estar(不规则)","estuve","estuviste","estuvo","estuvimos","estuvieron"]
          ]
        },
        note: "不定过去时表示过去某个时间完成的动作。不规则动词要单独记：ir 和 ser 同形（fui、fuiste、fue），靠上下文区分；hacer 的第三人称单数 c 变 z（hizo）；tener、estar 的词根变成 tuv-、estuv-，而且这些不规则形式的 yo、él 不带重音符号（tuve、tuvo）。常见时间词：ayer、el año pasado、hace dos días。",
        vocab: [
          {"es":"ayer","zh":"昨天","ex":"Ayer fui al cine."},
          {"es":"el año pasado","zh":"去年","ex":"El año pasado viví en Madrid."},
          {"es":"hace ... días","zh":"...天前","ex":"Hace tres días llegué."},
          {"es":"la semana pasada","zh":"上周","ex":"La semana pasada comí paella."},
          {"es":"¿qué hiciste?","zh":"你做了什么？","ex":"¿Qué hiciste ayer?"},
          {"es":"fue","zh":"他去了 / 他是（过去）","ex":"Fue a la playa. · Fue un buen día."}
        ]
      },
      quiz: [
        {"type":"fill","q":"\"hablar\"的yo不定过去时是？","answer":"hablé","explain":"-ar动词→-é"},
        {"type":"choice","q":"“comer” 的 yo 不定过去时词尾是？","options":["-é","-í","-ó","-aste"],"answer":1,"explain":"-er、-ir 动词：-í、-iste、-ió、-imos、-ieron，如 comí、viví。"},
        {"type":"fill","q":"\"hacer\"的él不定过去时是？","answer":"hizo","explain":"hacer 的第三人称单数是 hizo（c 变 z，保持读音）。"},
        {"type":"choice","q":"\"fue\"可能是哪个动词的变位？","options":["hacer","ir或ser","tener","estar"],"answer":1,"explain":"ir 和 ser 的不定过去时同形：fui、fuiste、fue。"},
        {"type":"fill","q":"\"去年\"用西语？","answer":"el año pasado","explain":"el año pasado=去年"}
      ]
    },
    {
      id: "a2-04", title: "过去未完成时", summary: "Pretérito Imperfecto变位与用法",
      learn: {
        grammar: {
          title: "过去未完成时变位",
          rows: [
            ["动词","yo","tú","él","nosotros","ellos"],
            ["hablar(ar→-aba)","hablaba","hablabas","hablaba","hablábamos","hablaban"],
            ["comer(er→-ía)","comía","comías","comía","comíamos","comían"],
            ["vivir(ir→-ía)","vivía","vivías","vivía","vivíamos","vivían"],
            ["ser(不规则)","era","eras","era","éramos","eran"],
            ["ir(不规则)","iba","ibas","iba","íbamos","iban"],
            ["ver(不规则)","veía","veías","veía","veíamos","veían"]
          ]
        },
        note: "过去未完成时表示过去的习惯、状态、背景描述，不强调动作的完成。常与时间词：antes(以前)、siempre(总是)、cada día(每天)、cuando era niño(小时候)搭配。与不定过去时对比：hablaba con mi madre(我过去常和妈妈聊天，习惯) vs hablé con mi madre(我和妈妈聊了天，一次完成)。",
        vocab: [
          {"es":"cuando era niño/a","zh":"小时候","ex":"Cuando era niño, jugaba al fútbol."},
          {"es":"antes","zh":"以前","ex":"Antes vivía en otro barrio."},
          {"es":"siempre","zh":"总是","ex":"Siempre iba al parque."},
          {"es":"cada día","zh":"每天","ex":"Cada día estudiaba español."},
          {"es":"mientras","zh":"...的时候/同时","ex":"Mientras comía, veía la tele."},
          {"es":"a menudo","zh":"经常","ex":"A menudo salía con amigos."}
        ]
      },
      quiz: [
        {"type":"choice","q":"\"hablaba\" 是什么时态？","options":["现在时","不定过去时","过去未完成时","将来时"],"answer":2,"explain":"-aba结尾=过去未完成时"},
        {"type":"fill","q":"\"comer\"的yo过去未完成时是？","answer":"comía","explain":"-er/-ir动词→-ía"},
        {"type":"choice","q":"\"Cuando era niño, jugaba...\" 中为什么用过去未完成时？","options":["因为hacer不规则","因为是过去的习惯","因为是昨天的动作","因为jugar以-ar结尾"],"answer":1,"explain":"小时候的习惯/状态用过去未完成时"},
        {"type":"fill","q":"\"ser\"的yo过去未完成时是？","answer":"era","explain":"ser 的过去未完成时不规则：era、eras、era、éramos、erais、eran。"},
        {"type":"choice","q":"以下哪个更适合用过去未完成时？","options":["昨天我去了学校","我以前每天走路去学校","上周我买了一本书","去年我去了西班牙"],"answer":1,"explain":"每天...=习惯/重复=过去未完成时"}
      ]
    },
    {
      id: "a2-05", title: "直接/间接宾语代词", summary: "me/te/lo/la/le/les位置与用法",
      learn: {
        grammar: {
          title: "宾语代词表",
          rows: [
            ["人称","直接宾语","间接宾语","意思"],
            ["我","me","me","我"],
            ["你","te","te","你"],
            ["他/她/您","lo/la","le","他/她/您"],
            ["我们","nos","nos","我们"],
            ["你们","os","os","你们"],
            ["他们","los/las","les","他们"]
          ]
        },
        note: "直接宾语是动作直接作用的人或物：Me ve（他看见我），Lo compro（我买它）。间接宾语是动作的接受者：Me da el libro（他把书给我）。代词放在变位动词前；遇到动词原形、现在分词、肯定命令式则连写在后：Dámelo（把它给我）。le、les 后面再接 lo、la 时变成 se：Se lo doy（我把它给他）。",
        vocab: [
          {"es":"me gusta","zh":"我喜欢","ex":"Me gusta este libro."},
          {"es":"te veo","zh":"我看见你","ex":"Te veo en clase."},
          {"es":"le doy","zh":"我给他","ex":"Le doy un regalo."},
          {"es":"nos dice","zh":"他告诉我们","ex":"Nos dice la verdad."},
          {"es":"se lo doy","zh":"我把它给他","ex":"Se lo doy ahora."},
          {"es":"¿me puedes ayudar?","zh":"你能帮我吗？","ex":"¿Me puedes ayudar, por favor?"}
        ]
      },
      quiz: [
        {"type":"choice","q":"\"Me gusta el café\" 中 me 是什么？","options":["直接宾语","间接宾语","主语","动词"],"answer":1,"explain":"gustar用间接宾语：me gusta=对我来说喜欢"},
        {"type":"fill","q":"\"他看见我\"用西语？","answer":"Me ve","explain":"直接宾语代词 me 放在变位动词前。","accept":["Me ve"]},
        {"type":"choice","q":"\"lo\" 替代的是什么？","options":["人(间接)","阳性单数事物(直接)","阴性复数","我们"],"answer":1,"explain":"lo=直接宾语，阳性单数"},
        {"type":"fill","q":"\"我把它给他\"用西语？","answer":"Se lo doy","explain":"le + lo 变成 se lo，避免 le lo。","accept":["Se lo doy"]},
        {"type":"choice","q":"\"¿Me puedes ayudar?\" 中 me 放在哪里？","options":["动词后面","动词前面","句末","任意位置"],"answer":1,"explain":"代词放在变位动词前面"}
      ]
    },
    {
      id: "a2-06", title: "将来时与计划", summary: "Futuro Simple · ir a + inf. · querer + inf.",
      learn: {
        grammar: {
          title: "将来时(Futuro Simple)规则变位",
          rows: [
            ["动词","yo","tú","él","nosotros","ellos"],
            ["hablar","hablaré","hablarás","hablará","hablaremos","hablarán"],
            ["comer","comeré","comerás","comerá","comeremos","comerán"],
            ["vivir","viviré","vivirás","vivirá","viviremos","vivirán"],
            ["ir(irregular)","iré","irás","irá","iremos","irán"],
            ["tener(irregular)","tendré","tendrás","tendrá","tendremos","tendrán"],
            ["hacer(irregular)","haré","harás","hará","haremos","harán"]
          ]
        },
        note: "将来时表示将来要发生的事。不规则动词词尾仍加-ré/-rás等，但词根变化：ir→ir-, tener→tendr-, hacer→har-, poder→podr-, querer→querr-, decir→dir-。口语中常用ir a+infinitivo表示将来：Voy a estudiar(我要学习)。querer+inf表示意愿：Quiero viajar(我想旅行)。",
        vocab: [
          {"es":"mañana","zh":"明天","ex":"Mañana iré al mercado."},
          {"es":"la próxima semana","zh":"下周","ex":"La próxima semana tendremos examen."},
          {"es":"en el futuro","zh":"将来","ex":"En el futuro viviré en España."},
          {"es":"ir a + inf.","zh":"打算/将要","ex":"Vamos a comer fuera."},
          {"es":"querer + inf.","zh":"想/要","ex":"Quiero aprender inglés."},
          {"es":"esperar + inf.","zh":"期望/打算","ex":"Espero viajar este verano."}
        ]
      },
      quiz: [
        {"type":"fill","q":"\"hablar\"的yo将来时是？","answer":"hablaré","explain":"将来时规则：动词原形+ré"},
        {"type":"choice","q":"口语中说\"我要去学习\"更常用哪个？","options":["Estudiaré","Voy a estudiar","Debo estudiar","Puedo estudiar"],"answer":1,"explain":"口语中ir a+inf.比将来时更常用"},
        {"type":"fill","q":"\"tener\"的yo将来时是？","answer":"tendré","explain":"tener→tendr-(不规则)+ré"},
        {"type":"choice","q":"\"hacer\"的将来时词根变化是？","options":["hac-","har-","haz-","hag-"],"answer":1,"explain":"hacer→har-(将来时不规则)"},
        {"type":"fill","q":"\"下周\"用西语？","answer":"la próxima semana","explain":"la próxima semana，也可以说 la semana que viene。","accept":["la próxima semana","la semana que viene","proxima semana"]}
      ]
    },
    {
      id: "a2-07", title: "健康与身体", summary: "身体部位 · doler · tener dolor · 医患对话",
      learn: {
        grammar: {
          title: "表达身体不适",
          rows: [
            ["结构","例句","意思"],
            ["Me duele(n) + 身体部位","Me duele la cabeza.","我头疼。"],
            ["Tengo dolor de + 身体部位","Tengo dolor de estómago.","我胃痛。"],
            ["Estoy + 形容词","Estoy enfermo/enferma.","我病了。"],
            ["Me siento + 形容词","Me siento mal.","我感觉不舒服。"],
            ["Tener + 名词","Tengo fiebre.","我发烧了。"],
            ["Estoy resfriado/a","Estoy resfriada.","我感冒了。"]
          ]
        },
        note: "doler用法类似gustar：单数身体部位用duele(Me duele la cabeza我头疼)，复数用duelen(Me duelen las piernas我腿疼)。tener dolor de+身体部位=某处痛。身体部位前通常加定冠词(el/la/los/las)。",
        vocab: [
          {"es":"la cabeza","zh":"头","ex":"Me duele la cabeza."},
          {"es":"la garganta","zh":"嗓子","ex":"Tengo dolor de garganta."},
          {"es":"el estómago","zh":"胃","ex":"Me duele el estómago."},
          {"es":"la fiebre","zh":"发烧","ex":"Tengo fiebre alta."},
          {"es":"la tos","zh":"咳嗽","ex":"Tengo mucha tos."},
          {"es":"el resfriado","zh":"感冒","ex":"Tengo un resfriado."}
        ]
      },
      quiz: [
        {"type":"choice","q":"\"Me duele la cabeza\" 的意思是？","options":["我头大","我头疼","我头秃","我头晕"],"answer":1,"explain":"Me duele la cabeza=我头疼"},
        {"type":"fill","q":"\"我胃痛\"用西语？","answer":"Me duele el estómago","explain":"Me duele el estómago，或 Tengo dolor de estómago。","accept":["Me duele el estómago","Tengo dolor de estómago","me duele el estomago"]},
        {"type":"choice","q":"\"Tengo fiebre\" 的意思是？","options":["我冷","我发烧了","我咳嗽","我感冒"],"answer":1,"explain":"tener fiebre=发烧"},
        {"type":"fill","q":"\"我病了\"(男性说)用西语？","answer":"Estoy enfermo","explain":"estar + enfermo / enferma（男 / 女）。","accept":["Estoy enfermo"]},
        {"type":"choice","q":"\"我腿疼\"应该用duelen还是duele？","options":["duele(pierna单数)","duelen(piernas复数)","都用","都不用"],"answer":1,"explain":"piernas是复数，所以用duelen"}
      ]
    },
    {
      id: "a2-08", title: "旅行与交通", summary: "旅行词汇 · 问路 · 交通工具 · 机场对话",
      learn: {
        grammar: {
          title: "常用旅行表达",
          rows: [
            ["表达","例句","意思"],
            ["¿Cómo se va a…?","¿Cómo se va al museo?","去博物馆怎么走？"],
            ["Quisiera un billete para…","Quisiera un billete para Sevilla.","我想买一张去塞维利亚的票。"],
            ["¿A qué hora sale…?","¿A qué hora sale el tren?","火车几点出发？"],
            ["¿De qué andén sale?","¿De qué andén sale el tren?","火车从几号站台出发？"],
            ["Tengo una reserva a nombre de…","Tengo una reserva a nombre de Li.","我有预订，名字是李。"],
            ["¿Cuánto se tarda en…?","¿Cuánto se tarda en llegar?","到那里要多久？"]
          ]
        },
        note: "交通工具前用 en：en tren（坐火车）、en autobús（坐公交）、en metro（坐地铁）、en avión（坐飞机）；步行是 a pie。买票时说 de ida（单程）或 de ida y vuelta（往返）。",
        vocab: [
          {"es":"el aeropuerto","zh":"机场","ex":"El aeropuerto está lejos."},
          {"es":"el billete / el boleto","zh":"票","ex":"Un billete de ida y vuelta."},
          {"es":"la maleta","zh":"行李箱","ex":"Mi maleta es muy pesada."},
          {"es":"la estación","zh":"车站","ex":"¿Dónde está la estación?"},
          {"es":"el hotel","zh":"酒店","ex":"Tengo una reserva en el hotel."},
          {"es":"la playa","zh":"海滩","ex":"Vamos a la playa."},
          {"es":"el andén","zh":"站台","ex":"El tren sale del andén 3."}
        ]
      },
      quiz: [
        {"type":"choice","q":"“¿A qué hora sale el tren?” 的意思是？","options":["火车几点到？","火车几点出发？","火车在哪儿？","火车票多少钱？"],"answer":1,"explain":"salir = 出发、离开；llegar = 到达。"},
        {"type":"fill","q":"“坐飞机”用西语怎么说？（介词 + 名词）","answer":"en avión","accept":["en avion"],"explain":"交通工具前用 en：en avión、en tren。"},
        {"type":"choice","q":"“¿Cómo se va al museo?” 的意思是？","options":["博物馆几点开门？","去博物馆怎么走？","博物馆在哪条街？","博物馆远吗？"],"answer":1,"explain":"¿Cómo se va a…? = 去……怎么走？"},
        {"type":"choice","q":"“la maleta” 的意思是？","options":["地图","行李箱","护照","酒店"],"answer":1,"explain":"la maleta = 行李箱。"},
        {"type":"fill","q":"“往返票”用西语怎么说？","answer":"un billete de ida y vuelta","accept":["billete de ida y vuelta","de ida y vuelta","ida y vuelta"],"explain":"de ida y vuelta = 往返；de ida = 单程。"}
      ]
    }
  ]
};
