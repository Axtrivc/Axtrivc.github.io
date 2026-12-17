// 西班牙语课程 · A1。课程唯一数据源：学习中心页面在构建时读取，复习页按需 import()。
// 字段见 source/espanol/_course/README.md。
export default {
  level: "A1", title: "入门", summary: "能用最简单的句子打招呼、介绍自己、问路和点餐。",
  units: [
    {
      id: "a1-01", title: "字母与发音", summary: "27 个字母 · 元音 · 辅音 · 重音规则",
      learn: {
        phonetics: [
          {"letter":"A a","name":"a","ipa":"/a/","es":"agua","zh":"水"},
          {"letter":"B b","name":"be","ipa":"/b/","es":"boca","zh":"嘴","tip":"与 v 同音"},
          {"letter":"C c","name":"ce","ipa":"/k/ · /θ/","es":"casa","zh":"家","tip":"ce、ci 读 /θ/，拉美读 /s/：cena"},
          {"letter":"D d","name":"de","ipa":"/d/","es":"dedo","zh":"手指","tip":"元音之间较轻：nada"},
          {"letter":"E e","name":"e","ipa":"/e/","es":"elefante","zh":"大象"},
          {"letter":"F f","name":"efe","ipa":"/f/","es":"familia","zh":"家庭"},
          {"letter":"G g","name":"ge","ipa":"/g/ · /x/","es":"gato","zh":"猫","tip":"ge、gi 读 /x/：gente"},
          {"letter":"H h","name":"hache","ipa":"不发音","es":"hola","zh":"你好"},
          {"letter":"I i","name":"i","ipa":"/i/","es":"isla","zh":"岛"},
          {"letter":"J j","name":"jota","ipa":"/x/","es":"jamón","zh":"火腿","tip":"舌根擦音，像用力的“喝”"},
          {"letter":"K k","name":"ka","ipa":"/k/","es":"kilo","zh":"公斤","tip":"只见于外来词"},
          {"letter":"L l","name":"ele","ipa":"/l/","es":"luna","zh":"月亮"},
          {"letter":"M m","name":"eme","ipa":"/m/","es":"madre","zh":"母亲"},
          {"letter":"N n","name":"ene","ipa":"/n/","es":"noche","zh":"夜晚"},
          {"letter":"Ñ ñ","name":"eñe","ipa":"/ɲ/","es":"niño","zh":"孩子","tip":"近似“尼”的声母"},
          {"letter":"O o","name":"o","ipa":"/o/","es":"oso","zh":"熊"},
          {"letter":"P p","name":"pe","ipa":"/p/","es":"pan","zh":"面包","tip":"不送气"},
          {"letter":"Q q","name":"cu","ipa":"/k/","es":"queso","zh":"奶酪","tip":"只出现在 que、qui，u 不发音"},
          {"letter":"R r","name":"erre","ipa":"/ɾ/ · /r/","es":"pero","zh":"但是","tip":"词首读颤音：rosa"},
          {"letter":"S s","name":"ese","ipa":"/s/","es":"sol","zh":"太阳"},
          {"letter":"T t","name":"te","ipa":"/t/","es":"tú","zh":"你","tip":"不送气"},
          {"letter":"U u","name":"u","ipa":"/u/","es":"uva","zh":"葡萄"},
          {"letter":"V v","name":"uve","ipa":"/b/","es":"vino","zh":"葡萄酒","tip":"与 b 同音"},
          {"letter":"W w","name":"uve doble","ipa":"/w/","es":"web","zh":"网站","tip":"只见于外来词"},
          {"letter":"X x","name":"equis","ipa":"/ks/","es":"taxi","zh":"出租车","tip":"México 中读 /x/"},
          {"letter":"Y y","name":"ye","ipa":"/ʝ/","es":"yo","zh":"我","tip":"单独作 y（和）时读 /i/"},
          {"letter":"Z z","name":"zeta","ipa":"/θ/","es":"zapato","zh":"鞋","tip":"拉美读 /s/"},
          {"letter":"ch","name":"双字母","ipa":"/tʃ/","es":"chocolate","zh":"巧克力"},
          {"letter":"ll","name":"双字母","ipa":"/ʝ/ · /ʎ/","es":"lluvia","zh":"雨","tip":"多数地区与 y 同音"},
          {"letter":"rr","name":"双字母","ipa":"/r/","es":"perro","zh":"狗","tip":"舌尖连续颤动"}
        ],
        grammar: {
          title: "重音规则",
          rows: [
            ["词尾", "重音位置", "例词"],
            ["元音、n、s", "倒数第二个音节", "casa · hablan · lunes"],
            ["其他辅音", "最后一个音节", "hablar · ciudad · español"],
            ["不符合以上两条", "写重音符号标出", "café · árbol · teléfono"]
          ]
        },
        note: "西班牙语字母表共 27 个字母，比英语多一个 ñ。ch、ll、rr 是双字母组合，2010 年起西班牙皇家学院不再把 ch、ll 算作独立字母。五个元音 a、e、i、o、u 发音固定，短促清晰。h 不发音；b 和 v 读音相同；c 在 e、i 前和 z 在西班牙读 /θ/（像英语 think 的 th），在拉美读 /s/。",
        vocab: [
          {"es":"hola","zh":"你好","ex":"¡Hola! ¿Qué tal?"},
          {"es":"adiós","zh":"再见","ex":"¡Adiós, hasta luego!"},
          {"es":"gracias","zh":"谢谢","ex":"Muchas gracias."},
          {"es":"por favor","zh":"请","ex":"Un café, por favor."},
          {"es":"sí / no","zh":"是/否","ex":"Sí, por supuesto."},
          {"es":"buenos días","zh":"早上好","ex":"¡Buenos días!"},
          {"es":"buenas tardes","zh":"下午好","ex":"¡Buenas tardes!"},
          {"es":"buenas noches","zh":"晚上好","ex":"¡Buenas noches!"},
          {"es":"¿qué tal?","zh":"怎么样？","ex":"¿Qué tal? — Muy bien."},
          {"es":"perdón","zh":"对不起","ex":"Perdón, no entiendo."}
        ]
      },
      quiz: [
        {"type":"choice","q":"字母 H 在西语中如何发音？","options":["像英语h","不发音（哑音）","像j一样","像中文喝"],"answer":1,"explain":"H永远不发音，是哑音字母。"},
        {"type":"choice","q":"\"Ñ\" 发音最接近中文哪个声母？","options":["n(呢)","ny(妮)","ng(昂)","m(嗯)"],"answer":1,"explain":"ñ 读 /ɲ/，接近“尼”的声母，如 niño、España。"},
        {"type":"fill","q":"西语有几个元音字母？（填数字）","answer":"5","explain":"a, e, i, o, u 五个元音。"},
        {"type":"choice","q":"字母 C 在 e/i 前面发什么音？","options":["/k/","/θ/或/s/","/g/","/x/"],"answer":1,"explain":"c 在 e、i 前，西班牙读 /θ/，拉美读 /s/；在 a、o、u 前读 /k/。"},
        {"type":"choice","q":"vino 里的 v 怎么读？","options":["像英语 v，咬下唇","和 b 一样，读 /b/","不发音","像 f"],"answer":1,"explain":"西班牙语里 b 和 v 读音相同，都不咬下唇。"},
        {"type":"choice","q":"\"gracias\" 的意思是？","options":["你好","再见","谢谢","请"],"answer":2,"explain":"gracias = 谢谢。"},
        {"type":"fill","q":"\"再见\"用西语怎么说？","answer":"adiós","explain":"adiós = 再见。"}
      ]
    },
    {
      id: "a1-02", title: "问候与自我介绍", summary: "姓名 · 国籍 · 年龄 · 职业",
      learn: {
        dialogue: [
          {"role":"甲","es":"¡Hola! Me llamo Carlos. ¿Y tú?","zh":"你好！我叫卡洛斯。你呢？"},
          {"role":"乙","es":"Hola, me llamo Ana. ¿Cómo estás?","zh":"你好，我叫安娜。你好吗？"},
          {"role":"甲","es":"Muy bien, gracias. ¿De dónde eres?","zh":"很好，谢谢。你来自哪里？"},
          {"role":"乙","es":"Soy de China. ¿Y tú?","zh":"我来自中国。你呢？"},
          {"role":"甲","es":"Soy de España, de Madrid. Encantado.","zh":"我来自西班牙马德里。很高兴认识你。"},
          {"role":"乙","es":"Encantada. ¿Qué haces? ¿Eres estudiante?","zh":"很高兴认识你。你做什么？你是学生吗？"},
          {"role":"甲","es":"Sí, soy estudiante. ¿Y tú?","zh":"是的，我是学生。你呢？"},
          {"role":"乙","es":"Soy profesora. Tengo 28 años.","zh":"我是老师。我28岁。"}
        ],
        grammar: {
          title: "动词 ser（是）现在时变位",
          rows: [
            ["人称","变位","例句"],
            ["yo (我)","soy","Yo soy estudiante."],
            ["tú (你)","eres","Tú eres muy amable."],
            ["él/ella (他/她)","es","Ella es de España."],
            ["nosotros (我们)","somos","Somos amigos."],
            ["vosotros (你们)","sois","Vosotros sois simpáticos."],
            ["ellos (他们)","son","Ellos son estudiantes."]
          ]
        },
        vocab: [
          {"es":"me llamo","zh":"我叫...","ex":"Me llamo Ana."},
          {"es":"¿cómo te llamas?","zh":"你叫什么？","ex":"¿Cómo te llamas?"},
          {"es":"¿de dónde eres?","zh":"你来自哪里？","ex":"¿De dónde eres?"},
          {"es":"soy de","zh":"我来自...","ex":"Soy de China."},
          {"es":"encantado/a","zh":"很高兴认识你（男/女）","ex":"Encantado de conocerte."},
          {"es":"¿cuántos años tienes?","zh":"你多大了？","ex":"¿Cuántos años tienes?"},
          {"es":"tengo ... años","zh":"我...岁","ex":"Tengo 18 años."},
          {"es":"soy estudiante","zh":"我是学生","ex":"Soy estudiante de español."},
          {"es":"¿qué haces?","zh":"你是做什么的？","ex":"¿Qué haces?"},
          {"es":"mucho gusto","zh":"很高兴认识你","ex":"Mucho gusto, soy Pedro."}
        ]
      },
      quiz: [
        {"type":"choice","q":"\"Me llamo\" 的意思是？","options":["我来自...","我叫...","我有...","我是..."],"answer":1,"explain":"llamarse 字面是“自己被叫作”，me llamo 就是“我叫……”。"},
        {"type":"choice","q":"\"ser\"动词yo的变位是？","options":["eres","es","soy","somos"],"answer":2,"explain":"yo soy = 我是"},
        {"type":"fill","q":"用西语说\"我来自中国\"：Soy __ China.","answer":"de","explain":"Soy de China，de表示来自。"},
        {"type":"choice","q":"如何问\"你来自哪里\"？","options":["¿Cómo estás?","¿De dónde eres?","¿Cuántos años tienes?","¿Cómo te llamas?"],"answer":1,"explain":"¿De dónde eres? = 你来自哪里？"},
        {"type":"fill","q":"\"很高兴认识你\"（男性说）","answer":"encantado","explain":"男性说 encantado，女性说 encantada。","accept":["encantado"]},
        {"type":"choice","q":"\"Tengo 20 años\" 的意思是？","options":["我有20个东西","我想要20岁","我20岁","我是20岁"],"answer":2,"explain":"西语用 tener（有）表达年龄：tengo 20 años，字面是“我有 20 岁”。"}
      ]
    },
    {
      id: "a1-03", title: "数字与时间", summary: "0-100 · 星期 · 月份 · 时刻",
      learn: {
        grammar: {
          title: "时间表达法",
          rows: [
            ["表达式","例句","意思"],
            ["¿Qué hora es?","¿Qué hora es?","现在几点？"],
            ["Son las + 数字","Son las tres.","三点钟"],
            ["Es la una","Es la una y media.","一点半"],
            ["y cuarto","Son las diez y cuarto.","十点一刻"],
            ["menos","Son las diez menos cinco.","九点五十五（差五分十点）"],
            ["de la mañana","Son las 8 de la mañana.","上午8点"],
            ["de la tarde","Son las 3 de la tarde.","下午3点"],
            ["de la noche","Son las 10 de la noche.","晚上10点"]
          ]
        },
        note: "16 到 29 写成一个词：dieciséis、veintiuno；30 以后用 y 连接：treinta y uno。一点钟用单数 es la una，其他钟点用复数 son las…。星期和月份首字母小写。100 单独用 cien，101 起用 ciento：ciento uno。",
        vocab: [
          {"es":"cero, uno, dos, tres","zh":"0、1、2、3","ex":"Tengo dos hermanos."},
          {"es":"cuatro, cinco, seis","zh":"4、5、6","ex":"Son las cinco."},
          {"es":"siete, ocho, nueve, diez","zh":"7、8、9、10","ex":"Diez euros, por favor."},
          {"es":"once, doce, trece, catorce, quince","zh":"11 至 15","ex":"Tengo quince años."},
          {"es":"dieciséis … veinte","zh":"16 至 20","ex":"Hay veinte alumnos."},
          {"es":"treinta, cuarenta, cincuenta","zh":"30、40、50","ex":"Hay treinta personas."},
          {"es":"lunes, martes, miércoles","zh":"周一、周二、周三","ex":"El lunes tengo clase."},
          {"es":"jueves, viernes, sábado, domingo","zh":"周四、周五、周六、周日","ex":"El sábado no trabajo."},
          {"es":"enero, febrero, marzo, abril","zh":"一月至四月","ex":"En enero hace frío."},
          {"es":"mayo … diciembre","zh":"五月至十二月","ex":"En diciembre celebramos la Navidad."},
          {"es":"cien / ciento","zh":"100","ex":"Cien euros. · Ciento veinte euros."},
          {"es":"mil","zh":"1000","ex":"Mil gracias."}
        ]
      },
      quiz: [
        {"type":"choice","q":"\"Son las cinco\" 意思是？","options":["五月","五号","五点钟","五岁"],"answer":2,"explain":"Son las + 数字 = ...点钟"},
        {"type":"fill","q":"星期一用西语怎么说？","answer":"lunes","explain":"lunes。西语的星期首字母小写。"},
        {"type":"choice","q":"\"¿Qué hora es?\" 的意思？","options":["今天几号","现在几点","你几岁","你叫什么"],"answer":1,"explain":"¿Qué hora es? = 现在几点？"},
        {"type":"choice","q":"\"cien\" 是多少？","options":["10","20","100","1000"],"answer":2,"explain":"cien=100，diez=10，mil=1000"},
        {"type":"fill","q":"一月份用西语怎么说？","answer":"enero","explain":"enero(1月) febrero(2月) marzo(3月)..."},
        {"type":"choice","q":"\"Son las tres y cuarto\" 是几点？","options":["3:04","3:15","3:25","3:30"],"answer":1,"explain":"y cuarto 是“一刻”，即 15 分；y media 是“半”。"}
      ]
    },
    {
      id: "a1-04", title: "家庭与描述", summary: "家庭成员 · 形容词 · ser描述",
      learn: {
        dialogue: [
          {"role":"甲","es":"¿Tienes hermanos?","zh":"你有兄弟姐妹吗？"},
          {"role":"乙","es":"Sí, tengo un hermano mayor y una hermana menor.","zh":"有，我有一个哥哥和一个妹妹。"},
          {"role":"甲","es":"¿Cómo es tu hermano?","zh":"你哥哥什么样？"},
          {"role":"乙","es":"Es alto, moreno y muy simpático.","zh":"他个子高，头发和肤色偏深，人很好。"}
        ],
        grammar: {
          title: "形容词与 ser（描述人物）",
          rows: [
            ["形容词","阳性","阴性","意思"],
            ["alto","alto","alta","高的"],
            ["bajo","bajo","baja","矮的"],
            ["moreno","moreno","morena","深色头发 / 肤色偏深"],
            ["rubio","rubio","rubia","金发"],
            ["guapo","guapo","guapa","好看的"],
            ["simpático","simpático","simpática","和蔼的、讨人喜欢的"],
            ["inteligente","inteligente","inteligente","聪明的(不变)"],
            ["tímido","tímido","tímida","害羞的"],
            ["gracioso","gracioso","graciosa","有趣的"]
          ],
          note: "形容词与名词性数一致：-o 结尾变 -a 成阴性，-e 结尾和大多数辅音结尾阴阳同形（inteligente、joven）。复数加 -s 或 -es。"
        },
        vocab: [
          {"es":"la familia","zh":"家庭","ex":"Tengo una familia grande."},
          {"es":"el padre / la madre","zh":"父亲/母亲","ex":"Mi padre es profesor."},
          {"es":"el hermano / la hermana","zh":"兄弟/姐妹","ex":"Mi hermana es mayor."},
          {"es":"el abuelo / la abuela","zh":"祖父、外祖父 / 祖母、外祖母","ex":"Mis abuelos viven en Madrid."},
          {"es":"el hijo / la hija","zh":"儿子/女儿","ex":"Tiene dos hijos."},
          {"es":"el tío / la tía","zh":"叔叔、舅舅 / 姑姑、阿姨","ex":"Mi tía vive en Barcelona."},
          {"es":"el primo / la prima","zh":"堂（表）兄弟 / 堂（表）姐妹","ex":"Mi primo es muy joven."},
          {"es":"¿cómo es?","zh":"什么样？","ex":"¿Cómo es tu casa?"},
          {"es":"mayor / menor","zh":"年长/年幼","ex":"Mi hermano es mayor."},
          {"es":"¿tienes...?","zh":"你有...吗？","ex":"¿Tienes mascotas?"}
        ]
      },
      quiz: [
        {"type":"choice","q":"\"hermano\" 的阴性形式是？","options":["hermano","hermana","hermanas","hermanita"],"answer":1,"explain":"-o结尾变-a：hermano → hermana"},
        {"type":"fill","q":"\"祖母\"用西语怎么说？","answer":"la abuela","explain":"el abuelo（祖父）/ la abuela（祖母）。","accept":["la abuela","abuela"]},
        {"type":"choice","q":"\"alto\" 的阴性形式是？","options":["alto","alta","altoa","altos"],"answer":1,"explain":"-o结尾形容词阴性变-a"},
        {"type":"choice","q":"\"¿Tienes hermanos?\" 的意思是？","options":["你叫什么","你多大了","你有兄弟姐妹吗","你住哪里"],"answer":2,"explain":"¿Tienes...? = 你有...吗？"},
        {"type":"choice","q":"\"inteligente\" 有阴性变化吗？","options":["有，inteligenta","有，inteligento","没有，不变","有，inteligentea"],"answer":2,"explain":"-e结尾的形容词阴阳性相同"},
        {"type":"fill","q":"\"好看的\"男性形式用西语怎么说？","answer":"guapo","explain":"guapo(男) / guapa(女)"}
      ]
    },
    {
      id: "a1-05", title: "食物与饮品", summary: "点餐 · 食物词汇 · gustar",
      learn: {
        dialogue: [
          {"role":"甲","es":"Buenas tardes. ¿Qué van a tomar?","zh":"下午好。你们想点什么？"},
          {"role":"乙","es":"Para mí, una paella, por favor.","zh":"给我来一份海鲜饭。"},
          {"role":"甲","es":"¿Algo más? ¿De beber?","zh":"还要别的吗？喝点什么？"},
          {"role":"乙","es":"Un vaso de agua, por favor.","zh":"请给我一杯水。"},
          {"role":"甲","es":"Muy bien. Enseguida.","zh":"好的，马上来。"}
        ],
        grammar: {
          title: "动词 gustar（喜欢）用法",
          rows: [
            ["人称","用法","例句"],
            ["(我)","me gusta(n)","Me gusta el café. 我喜欢咖啡"],
            ["(你)","te gusta(n)","¿Te gusta el fútbol? 你喜欢足球吗？"],
            ["(他/她)","le gusta(n)","Le gusta la música. 他喜欢音乐"],
            ["(我们)","nos gusta(n)","Nos gustan los perros. 我们喜欢狗"],
            ["(你们)","os gusta(n)","¿Os gusta viajar? 你们喜欢旅行吗？"],
            ["(他们)","les gusta(n)","Les gusta cocinar. 他们喜欢做饭"]
          ]
        },
        note: "gustar 的主语是“被喜欢的东西”：单数或动词原形用 gusta，复数名词用 gustan。语序和中文相反：Me gustan los perros，字面是“狗让我喜欢”。",
        vocab: [
          {"es":"el desayuno","zh":"早餐","ex":"El desayuno es a las ocho."},
          {"es":"el almuerzo / la comida","zh":"午餐","ex":"Como a las dos."},
          {"es":"la cena","zh":"晚餐","ex":"La cena es a las nueve."},
          {"es":"el pan","zh":"面包","ex":"Me gusta el pan."},
          {"es":"la ensalada","zh":"沙拉","ex":"Quiero una ensalada."},
          {"es":"el pollo / la carne","zh":"鸡/肉","ex":"No como carne."},
          {"es":"el pescado","zh":"鱼","ex":"El pescado es fresco."},
          {"es":"el agua / el café / el té","zh":"水/咖啡/茶","ex":"Un café con leche."},
          {"es":"la cerveza / el vino","zh":"啤酒/葡萄酒","ex":"Una cerveza fría."},
          {"es":"la fruta","zh":"水果","ex":"Me gusta mucho la fruta."}
        ]
      },
      quiz: [
        {"type":"choice","q":"\"Me gusta el café\" 的意思是？","options":["我不喜欢咖啡","我喜欢咖啡","咖啡在喝我","我有一杯咖啡"],"answer":1,"explain":"me gusta = 我喜欢"},
        {"type":"choice","q":"说\"我喜欢狗(复数)\"用哪个？","options":["Me gusta el perro","Me gustan los perros","Me gusta perros","Me gustan perro"],"answer":1,"explain":"复数名词用gustan，且需加定冠词los"},
        {"type":"fill","q":"\"午餐\"用西语怎么说？","answer":"el almuerzo","explain":"午餐是 el almuerzo，西班牙也常说 la comida。","accept":["el almuerzo","almuerzo","la comida","comida"]},
        {"type":"choice","q":"\"¿Qué van a tomar?\" 在餐厅意思是？","options":["你们要去哪里","你们想喝/吃什么","你们几点到","你们是谁"],"answer":1,"explain":"tomar在此语境=点餐/吃喝"},
        {"type":"fill","q":"\"Una cerveza, __ favor.\" 空格填什么？","answer":"por","explain":"por favor = 请"}
      ]
    },
    {
      id: "a1-06", title: "规则动词现在时", summary: "-ar/-er/-ir动词变位",
      learn: {
        grammar: {
          title: "规则动词现在时变位",
          rows: [
            ["人称","hablar(说-ar)","comer(吃-er)","vivir(住-ir)"],
            ["yo","hablo","como","vivo"],
            ["tú","hablas","comes","vives"],
            ["él/ella","habla","come","vive"],
            ["nosotros","hablamos","comemos","vivimos"],
            ["vosotros","habláis","coméis","vivís"],
            ["ellos","hablan","comen","viven"]
          ]
        },
        note: "-ar动词去-ar加：-o, -as, -a, -amos, -áis, -an。-er动词去-er加：-o, -es, -e, -emos, -éis, -en。-ir动词去-ir加：-o, -es, -e, -imos, -ís, -en。注意vosotros的-áis/-éis/-ís重音符号。",
        vocab: [
          {"es":"hablar","zh":"说话","ex":"Hablo español todos los días."},
          {"es":"comer","zh":"吃、吃午饭","ex":"¿A qué hora comes?"},
          {"es":"vivir","zh":"住","ex":"Vivo en Shanghái."},
          {"es":"trabajar","zh":"工作","ex":"Trabajo en una empresa."},
          {"es":"estudiar","zh":"学习","ex":"Estudio español."},
          {"es":"beber","zh":"喝","ex":"Bebemos agua."},
          {"es":"escribir","zh":"写","ex":"Escribo una carta."},
          {"es":"leer","zh":"读","ex":"Leo libros."},
          {"es":"abrir","zh":"打开","ex":"Abro la ventana."},
          {"es":"necesitar","zh":"需要","ex":"Necesito ayuda."}
        ]
      },
      quiz: [
        {"type":"fill","q":"\"hablar\"的yo变位是？","answer":"hablo","explain":"-ar动词：去-ar加-o"},
        {"type":"choice","q":"\"comer\"的nosotros变位是？","options":["comes","come","comemos","comen"],"answer":2,"explain":"-er动词nosotros：-emos"},
        {"type":"fill","q":"\"vivir\"的tú变位是？","answer":"vives","explain":"-ir动词tú：-es"},
        {"type":"choice","q":"\"habláis\" 是哪个人称？","options":["yo","nosotros","vosotros","ellos"],"answer":2,"explain":"-áis是vosotros(你们)的-ar动词结尾"},
        {"type":"choice","q":"\"escribir\" 属于哪类动词？","options":["-ar动词","-er动词","-ir动词","不规则动词"],"answer":2,"explain":"escribir以-ir结尾，是-ir规则动词"},
        {"type":"fill","q":"\"我们学习\"用西语？","answer":"estudiamos","explain":"estudiar是-ar动词，nosotros加-amos"}
      ]
    },
    {
      id: "a1-07", title: "方位与地点", summary: "estar en · 问路 · 方向词 · 城市词汇",
      learn: {
        grammar: {
          title: "方位与地点表达",
          rows: [
            ["表达","例句","意思"],
            ["¿Dónde está...?","¿Dónde está el banco?","...在哪里？"],
            ["está en...","El banco está en la calle Mayor.","...在...街上。"],
            ["a la derecha / izquierda","Gira a la derecha.","向右 / 向左（转）"],
            ["todo recto","Sigue todo recto.","直走"],
            ["cerca de / lejos de","Está cerca del parque.","离……近 / 远"],
            ["delante de / detrás de","Está delante de la escuela.","在...前面/后面"],
            ["al lado de","El café está al lado del banco.","在...旁边"]
          ]
        },
        note: "表示位置用 estar（estar en…），表示身份、特征用 ser。问路时常用命令式：gira（转）、sigue（继续走）、cruza（穿过）。cerca、lejos 后面接地点时加 de：cerca de la plaza。",
        vocab: [
          {"es":"el banco","zh":"银行","ex":"¿Dónde está el banco?"},
          {"es":"la farmacia","zh":"药店","ex":"La farmacia está cerca."},
          {"es":"el supermercado","zh":"超市","ex":"Voy al supermercado."},
          {"es":"la calle","zh":"街道","ex":"Vivo en esta calle."},
          {"es":"la plaza","zh":"广场","ex":"La plaza es grande."},
          {"es":"el parque","zh":"公园","ex":"El parque está al lado."},
          {"es":"la iglesia","zh":"教堂","ex":"La iglesia es muy antigua."},
          {"es":"el museo","zh":"博物馆","ex":"¿Cuándo abre el museo?"}
        ]
      },
      quiz: [
        {"type":"fill","q":"\"...在哪里？\"用西语？","answer":"¿Dónde está?","explain":"¿Dónde está…? = ……在哪里？","accept":["¿Dónde está?","donde esta"]},
        {"type":"choice","q":"\"Gira a la derecha\" 的意思是？","options":["往左转","直走","往右转","后退"],"answer":2,"explain":"a la derecha=往右"},
        {"type":"fill","q":"\"直走\"用西语？","answer":"Sigue todo recto","explain":"todo recto = 一直往前；sigue 是“继续”。","accept":["Sigue todo recto","todo recto"]},
        {"type":"choice","q":"\"cerca\" 的反义词是？","options":["grande","lejos","pequeño","cerca"],"answer":1,"explain":"cerca(近) ↔ lejos(远)"},
        {"type":"fill","q":"\"在...旁边\"用西语？","answer":"al lado de","explain":"al lado de=在...旁边"}
      ]
    },
    {
      id: "a1-08", title: "爱好与天气", summary: "me gusta + inf. · 天气表达 · 运动词汇",
      learn: {
        grammar: {
          title: "天气表达法",
          rows: [
            ["结构","例句","意思"],
            ["Hace + 天气词","Hace frío. / Hace calor.","天冷/天热。"],
            ["Hay + 天气词","Hay niebla. / Hay tormenta.","有雾/有暴风雨。"],
            ["Está + 天气词","Está lloviendo. / Está nublado.","正在下雨/天阴了。"],
            ["Llueve / Nieva","Llueve mucho.","下雨/下雪。"],
            ["¿Qué tiempo hace?","¿Qué tiempo hace hoy?","今天天气怎么样？"]
          ]
        },
        note: "天气多用第三人称单数：hace frío（天冷）、llueve（下雨）、nieva（下雪）。estar + 现在分词表示正在发生：está lloviendo。说爱好用 me gusta + 动词原形，或 me gustan + 复数名词。",
        vocab: [
          {"es":"hace frío / calor","zh":"天冷/天热","ex":"Hoy hace mucho frío."},
          {"es":"hace sol / viento","zh":"晴天/有风","ex":"Hace sol, vamos a la playa."},
          {"es":"llueve / nieva","zh":"下雨/下雪","ex":"Llueve mucho en otoño."},
          {"es":"el fútbol","zh":"足球","ex":"Me gusta jugar al fútbol."},
          {"es":"el baloncesto","zh":"篮球","ex":"Juego al baloncesto."},
          {"es":"la natación","zh":"游泳","ex":"Me gusta la natación."},
          {"es":"jugar al + deporte","zh":"玩...运动","ex":"Jugar al tenis."},
          {"es":"ver la televisión","zh":"看电视","ex":"Veo la televisión por la noche."},
          {"es":"escuchar música","zh":"听音乐","ex":"Escucho música todos los días."},
          {"es":"leer libros","zh":"看书","ex":"Me gusta leer libros."}
        ]
      },
      quiz: [
        {"type":"fill","q":"\"今天天气怎么样？\"用西语？","answer":"¿Qué tiempo hace hoy?","explain":"¿Qué tiempo hace?=天气怎么样？"},
        {"type":"choice","q":"\"Hace frío\" 的意思是？","options":["做饭很冷","天冷","他很冷","冰箱"],"answer":1,"explain":"hace frío=天气冷"},
        {"type":"fill","q":"\"正在下雨\"用西语？","answer":"Está lloviendo","explain":"estar+现在分词=正在进行"},
        {"type":"choice","q":"\"Me gusta jugar al fútbol\" 中 jugar 后面加什么？","options":["de","en","al","con"],"answer":2,"explain":"jugar al+运动=玩...运动"},
        {"type":"fill","q":"\"我喜欢听音乐\"用西语？","answer":"Me gusta escuchar música","explain":"me gusta + 动词原形 = 我喜欢做……","accept":["Me gusta escuchar música","Me gusta escuchar musica"]},
        {"type":"choice","q":"\"hace sol\" 的反义表达是？","options":["hace frío","hace calor","está nublado","hace viento"],"answer":2,"explain":"hace sol 是晴天，está nublado 是阴天。"}
      ]
    }
  ]
};
