/* ============================================================
 * 角色配置文件 —— 想换人、换图、改台词，只改这里
 * img   : 头像/立绘（正方形最好，jpg/png/webp 都行）
 * cg    : 好感度解锁的“相册图”，按顺序对应 CG_UNLOCK 里的分数
 * lines : 台词。配音文件命名 = audio/girls/<角色id>_<类型>_<序号>.mp3
 *         例：haibara 的 right 第 1 句 → audio/girls/haibara_right_1.mp3
 *         没有对应音频就只显示文字，不会报错
 * ============================================================ */
window.CG_UNLOCK = [30, 80, 150];

window.GIRLS = {
  haibara: {
    name: "灰原哀", tags: ["冷静聪明", "毒舌傲娇"], color: "#5b6bc9",
    img: "img/girls/haibara.jpg",
    cg: ["img/cg/haibara_1.jpg", "img/cg/haibara_2.jpg", "img/cg/haibara_3.jpg"],
    lines: {
      hello: ["又来背单词了？……也好，比发呆强。", "今天的案件：从句子里推理出词义。别让我失望。"],
      right: ["推理正确。勉强及格吧。", "不错嘛，有点侦探的样子了。", "哼，这次算你运气好。"],
      wrong: ["……证据就在句子里，你没看到吗？", "错了。再读一遍上下文。", "这种程度的陷阱都会中招？"],
      done:  ["结案。明天记得复查，人类的记忆可是很不可靠的。"]
    }
  },
  suzuran: {
    name: "铃兰", tags: ["元气开朗", "大大咧咧"], color: "#e0527a",
    img: "img/girls/suzuran.jpg",
    cg: ["img/cg/suzuran_1.jpg", "img/cg/suzuran_2.jpg", "img/cg/suzuran_3.jpg"],
    lines: {
      hello: ["耶！复习大作战开始啦！打倒遗忘魔王！", "今天也要元气满满地复习哦～"],
      right: ["好厉害！暴击！", "Combo！继续冲冲冲！", "哈哈哈，魔王在发抖！"],
      wrong: ["呜哇被反击了！没关系再来！", "差一点点！下次一定！"],
      done:  ["胜利！今天的你超帅的！"]
    }
  },
  chitanda: {
    name: "千反田爱瑠", tags: ["好奇心强", "天然呆"], color: "#8a6fd1",
    img: "img/girls/chitanda.jpg",
    cg: ["img/cg/chitanda_1.jpg", "img/cg/chitanda_2.jpg", "img/cg/chitanda_3.jpg"],
    lines: {
      hello: ["我很好奇！这个单词到底是什么意思呢？", "一起来认识新单词吧，我好在意它们的故事！"],
      right: ["原来如此！你记住了呢！", "太好了，我也记住了！"],
      wrong: ["没关系，我们再看一遍例句吧！", "我很好奇……下次见到它你会不会认出来？"],
      done:  ["今天认识了好多新朋友（单词）呢！"]
    }
  },
  rin: {
    name: "远坂凛", tags: ["傲娇强气", "魔术天才"], color: "#c8323c",
    img: "img/girls/rin.jpg",
    cg: ["img/cg/rin_1.jpg", "img/cg/rin_2.jpg", "img/cg/rin_3.jpg"],
    lines: {
      hello: ["拼写就是咒语，错一个字母魔术就会失败。懂了吗？", "听好了，我可不会教第二遍……好吧，会。"],
      right: ["哼，咏唱完美。", "不错，有当我弟子的资格了。", "这才像话嘛。"],
      wrong: ["咒语念错了！再来！", "真是的……字母顺序给我记好！", "这样下去魔力会暴走的！"],
      done:  ["今天的修行到此为止。……做得还行啦。"]
    }
  },
  snow: {
    name: "白雪姬", tags: ["温柔善良", "纯真"], color: "#3d63c9",
    img: "img/girls/snow.jpg",
    cg: ["img/cg/snow_1.jpg", "img/cg/snow_2.jpg", "img/cg/snow_3.jpg"],
    lines: {
      hello: ["我们来玩配对游戏吧，每配对一组就送你一个苹果～", "小矮人们也在一起学习哦。"],
      right: ["配对成功！真棒～", "你真聪明！"],
      wrong: ["哎呀，好像不是这一对呢。", "别着急，慢慢来～"],
      done:  ["全部配对完成！请吃苹果～"]
    }
  },
  elaina: {
    name: "伊蕾娜", tags: ["魔女", "旅行者"], color: "#6a4fb3",
    img: "img/girls/elaina.jpg",
    cg: ["img/cg/elaina_1.jpg", "img/cg/elaina_2.jpg", "img/cg/elaina_3.jpg"],
    lines: {
      hello: ["我是旅行的魔女伊蕾娜。这一站的故事，要不要一起看看？", "旅途中会遇到很多陌生单词哦。"],
      right: ["哎呀，不愧是我的旅伴。", "没错。和美丽又聪明的我一样聪明呢。"],
      wrong: ["……旅伴的英语有点让人担心呢。", "不对哦。再看看上下文吧。"],
      done:  ["这一站的旅程结束了。下一站见。"]
    }
  },
  inori: {
    name: "楪祈", tags: ["歌姬", "治愈"], color: "#d4558f",
    img: "img/girls/inori.jpg",
    cg: ["img/cg/inori_1.jpg", "img/cg/inori_2.jpg", "img/cg/inori_3.jpg"],
    lines: {
      hello: ["……听。句子在唱歌。", "闭上眼睛，听清楚每一个词。"],
      right: ["……嗯。你听到了。", "好耳朵。"],
      wrong: ["……再听一次。", "没关系。我会一直唱。"],
      done:  ["今天的歌会，结束了。……谢谢你来听。"]
    }
  },
  shibuya: {
    name: "涩谷凛", tags: ["偶像", "努力"], color: "#4a74d6",
    img: "img/girls/shibuya.jpg",
    cg: ["img/cg/shibuya_1.jpg", "img/cg/shibuya_2.jpg", "img/cg/shibuya_3.jpg"],
    lines: {
      hello: ["句子也有节奏，排对顺序才能上舞台。", "来吧，Producer，一起排练！"],
      right: ["完美的舞台！", "节奏对了！就是这种感觉！"],
      wrong: ["节奏乱了……再来一次！", "别放弃，偶像也是练出来的！"],
      done:  ["今天的排练结束！明天也一起努力吧。"]
    }
  },
  sakurako: {
    name: "奈良樱子", tags: ["文静内向", "害羞"], color: "#b8865a",
    img: "img/girls/sakurako.jpg",
    cg: ["img/cg/sakurako_1.jpg", "img/cg/sakurako_2.jpg", "img/cg/sakurako_3.jpg"],
    lines: {
      hello: ["那、那个……一起读一篇小文章好吗？", "考研阅读……其实就是在文章里认出单词的样子……"],
      right: ["对、对的！好厉害……", "嗯……填得很好。"],
      wrong: ["啊……这里好像不太对……", "没、没关系的，再想想看……"],
      done:  ["读完了……谢谢你陪我。"]
    }
  }
};
