'use strict';
// 按 WR2.preds 的稳定 id 对应题目。练笔补充稿与原真题范文分开。
window.FieldEnglishPlans = {
  p1: {
    read: '先看年份和单位。两类车跨了同一段时间，一个降、一个升。题目还要求评论，写完数字要解释这种分化。',
    plan: [
      '把两组起止数放进一句话，用 while 转折。单位是百万辆，数字后写 million。',
      '换到买车人的角度。每天通勤的人会算长期用车成本，有固定充电位的人可能更愿意换电动车。',
      '回看 2021 年，燃油车仍卖得更多。可以说差距缩小，别写成电动车销量已经反超。'
    ],
    line: 'From 2018 to 2021, sales of fuel-powered cars fell from 28.01 million to 16.81 million, while sales of electric cars rose from 0.77 million to 4.2 million.'
  },
  p2: {
    read: '只有 2019 年，能比较的是支付方式的份额。先找最大项，再找能用简单倍数描述的第二项。',
    plan: [
      '移动支付占一半，刷卡占四分之一。现金和其他方式合计也占四分之一。',
      '写一个结账场景。拿出手机扫码就能付款，省去准备零钱和等待找零的时间。',
      '现金还占 17%。据此建议商家保留现金支付，照顾不用智能手机的顾客。'
    ],
    line: 'Mobile payments accounted for half of the total, twice the share of card payments.'
  },
  p3: {
    read: '先看 60% 和 20% 的关系。题目问这座城市居民如何出行，图里没有通勤距离，也没有往年的数据。',
    plan: [
      '用三倍写公共交通和私家车，再用一句话交代共享单车占 12%、步行占 8%。',
      '想想开车出门要付出什么。停车费和找车位的时间，都能解释为什么有人愿意坐公交。',
      '从另外两项找到建议。改善车站附近的人行道和单车停放点，让乘客更容易到站。'
    ],
    line: 'The share of residents who used public transport was three times that of residents who drove private cars.'
  },
  p4: {
    read: '先分单位。在线教育看人数，网络普及看百分比。两项都上升，可以并列写，但不能直接比较两个数的大小。',
    plan: [
      '把 1.1 亿和 4.23 亿换成 110 million 和 423 million。普及率从 50.3% 升至 64.5%，增加 14.2 个百分点。',
      '用一个人把两组数据连起来。家里接入互联网以后，偏远地区的学生也能在课后看外地教师的录像课。',
      '指出联网只解决了能否上课。要让学生学会，还可以安排教师答疑和作业反馈。'
    ],
    line: 'Between 2015 and 2020, the number of online learners grew from 110 million to 423 million, while internet access rose from 50.3% to 64.5%.'
  },
  p5: {
    read: '题干同时出现 picture 和 chart，先各写一句。漫画说一位车主省了钱，图表说销量上升。评论时把省钱当成可能的原因。',
    plan: [
      '先转述车主的话，再写销量从 450 万辆升至 950 万辆。两倍是 900 万，所以可以说 more than doubled。',
      '设想每天开车上班的人，比较加油和充电的花费，再补充一个限制条件，例如住所附近有没有充电桩。',
      '把两幅图合起来。想让更多人享受低用车成本，就要让没有私人车位的人也能方便充电。'
    ],
    line: 'The driver’s experience offers one possible explanation for the rise in sales.',
    sample: `In the cartoon, a driver says that owning an electric car has saved him a lot of money. The chart shows that sales of electric cars more than doubled from 4.5 million in 2021 to 9.5 million in 2024.

The driver’s experience offers one possible explanation for the rise in sales. Someone who drives to work every day may spend much less on electricity than on petrol. Even a small saving on each trip can add up to a considerable sum over several years. For families on a tight budget, this could make the choice much easier. However, drivers who cannot charge their cars at home may have to travel a long way to find a public charging station.

In my view, cities should install more chargers near apartment buildings and workplaces. This would allow more drivers to enjoy the savings shown in the cartoon without spending extra time looking for a place to charge.`
  },
  p6: {
    read: '先圈出两个动作 express your thanks 和 welcome。你已经回国，所以写对方的帮助用过去时，写来华安排用将来或条件句。',
    plan: [
      '称呼 Dear Paul，提到刚结束的中美交流项目，直接感谢他的热情接待。',
      '只写一件具体的帮助，例如他带你认识同事，让你很快适应新环境。顺势提出回请他来中国。',
      '请他提前告诉你方便的日期，并提出带他游览家乡。落款按题目写 Zhang Wei。'
    ],
    line: 'If you come to China, I would love to show you around my hometown and introduce you to my family.'
  },
  p7: {
    read: '收件人是校长办公室。圈出 complaint 和 suggestions，给每个问题配一个能落实的做法。',
    plan: [
      '用 Dear Sir or Madam 开头。写清学生身份和投诉对象是学校食堂。',
      '饭贵就提供平价套餐，关门早就延时，选择少就每周换菜单。先写对学生造成的影响，再提建议。',
      '礼貌请求考虑建议，按题目署名 Li Ming。'
    ],
    line: 'Students with late classes often find the cafeteria closed by the time they arrive.',
    sample: `Dear Sir or Madam,

I am a student at our university, and I am writing to express my concerns about the school cafeteria.

Many meals are too expensive for students on a tight budget. Could the cafeteria offer a few low-cost set meals every day? Students with late classes often find the cafeteria closed by the time they arrive. Keeping it open for another hour would help them get a hot dinner. I would also suggest changing the menu each week to give students more choices.

Thank you for considering these suggestions. I look forward to your reply.

Yours sincerely,
Li Ming`
  },
  p8: {
    read: '看到 notice 就写标题和日期。题目有两个任务，通知国际学生参加比赛，同时招募志愿者。主办方是学生会。',
    plan: [
      '标题 Notice 居中，下一行右侧写日期（月日年）。第一段用 This notice is written to 加题干里的两个任务。',
      '第二段活动挑两句：时间地点和目的；再借志愿者三句，把“解释规则、引导选手”接进能力要求。',
      '第三段写报名方式和截止时间，加 Come on and join us now!，落款写 The Student Union。'
    ],
    line: 'The competition is to be held in the university hall at 7 p.m. on May 20. It aims to enrich our campus life and help students from different countries know each other.',
    sample: `Notice
May 5th, 2025

This notice is written to inform the international students about the “Hope” singing competition and call for volunteers.

The competition is to be held in the university hall at 7 p.m. on May 20. It aims to enrich our campus life and help students from different countries know each other. All international students are welcome to perform or come along to support their friends. Several volunteers are needed for this activity. They should be patient and outgoing. In addition, they ought to have good communication skills and be proficient in English.

Those who are interested in being part of it call 12345678 or visit the Student Union office by May 12. Come on and join us now!

The Student Union`
  },
  p9: {
    read: 'meeting has been held 表明会议已经开完。纪要写会上确定了什么，义卖本身可以还没举行。先记下受助对象是困难儿童。',
    plan: [
      '左顶格写 Subject、Date、Location、Present 四行头。把会议时间与义卖时间分开，题干没给出席者就不编。',
      'The minutes are as follows: 后编号。第一条借活动流程句，第二条借活动目的句。',
      '第三条按题干补志愿者要求或下一步安排，不加书信落款。'
    ],
    line: 'It aims to raise money to buy school supplies for children in need.',
    sample: `Subject: Charity Sale
Date: May 6th, 2025
Location: Room 201
Present: The class monitor and 30 students
The minutes are as follows:
1. The charity sale includes a variety of processes, such as collecting donated books and toys, putting price tags on them and selling them on the school square.
2. It aims to raise money to buy school supplies for children in need.
3. Several volunteers are needed for this sale. They should be patient and good at communication. Those who want to help can give their names to the class monitor by May 12.`
  },
  p10: {
    read: '五项数据先找过半的一项。题目问的是学生获取新闻的渠道，不涉及他们使用设备的总时长。',
    plan: [
      '手机占 52%，电脑占 21%。把其余三项合计为 27%，避免整段都在列数字。',
      '用课间的几分钟举例。手机推送让学生随时知道新闻，但只读标题也容易漏掉重要背景。',
      '针对这个风险给一条建议，转发前打开全文并核对消息来源。'
    ],
    line: 'At 52%, smartphones alone accounted for a larger share than all the other news sources combined.'
  },
  p11: {
    read: '圈出“工作日”和“上班族”，这两个限定词能直接引出午休时间有限。用 61.3% 突出首选，再挑接近的两项作对照。',
    plan: [
      '点外卖占 61.3%。去餐馆占 17.5%，自己做饭占 16%，两者只差 1.5 个百分点。',
      '比较三种方式需要的时间。外卖可以提前下单，省下往返餐馆或准备食材的时间。',
      '回到工作日的限制。企业可以提供微波炉和冰箱，让愿意带饭的人也能节省时间。'
    ],
    line: 'Ordering lunch in advance allows office workers to spend more of their break eating and less of it waiting in line.'
  },
  p12: {
    read: 'David 想了解中国的机器人展，题目指定推荐 Hope。写完展名后，替朋友回答“我到那里能看到什么、亲手做什么”。',
    plan: [
      '用 Dear David 开头，回应他对机器人的兴趣，直接推荐展览。',
      '把理由写成两个场景，例如看机械臂分拣零件，以及在工作人员指导下操作小机器人。',
      '提出可以陪他参观，请他告诉你方便的日期，署名 Li Ming。'
    ],
    line: 'What I like most about the show is that visitors can try operating a small robot with the help of an engineer.'
  }
};
