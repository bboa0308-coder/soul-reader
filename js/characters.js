/* 讀靈師人物資料：人物圖鑑、章末引導、寫作台共用
   img 留空會顯示命名印；補立繪時把圖片放進 images/ 再填路徑即可。
   ※ 文字取自世界觀頁。lock 是「未解封」的伏筆，只寫公開過的懸念。 */
window.SR_CHARS = (function () {
  const B = { log: ['黎一然讀靈錄', 'https://liyiranarchive.blogspot.com/'], herb: ['黎氏中藥房', 'https://lishiherbal.blogspot.com/'], wear: ['玄衣集', 'https://xuanyi-studio.blogspot.com/'], style: ['杏月穿搭美妝誌', 'https://xingyueedit.blogspot.com/'], gem: ['陸珩珠寶', 'https://luhenghighjewelry.blogspot.com/'], old: ['古藝軒', 'https://guyixuan.blogspot.com/'], code: ['數碼維度', 'coded_dimension.html'], file: ['JCT 異常檔案', 'jct_anomaly_archive.html'], origin: ['天地起源', 'worldview.html#section-origin'] };
  return [
    { id: 'liyiran', name: '黎一然', en: 'LI YIRAN', group: '現世', seal: '讀', role: '讀靈師・黎氏中藥房傳人', img: 'bg-dimensions.webp', text: '承襲「讀靈」之力，能讀取殘留在人、器物與土地中的記憶痕跡，並寫成《讀靈錄》。十二歲那年母親失蹤，他繼承了母親留下的中藥房，後來與杏月共同創辦玄衣集。', rel: [['lizongli', '母親'], ['xingyue', '夥伴'], ['luyunxiao', '摯友'], ['jct', '平行時空的自己'], ['hasama', '讀靈傳承'], ['yunyun', '前世淵源']], go: [B.log, B.herb, B.wear], lock: '他與雲長老的前世淵源' },
    { id: 'xingyue', name: '杏月', en: 'XINGYUE', group: '現世', seal: '杏', role: '黎一然的助理與夥伴・玄衣集共同創辦人', text: '兼具古典清冷氣韻與現代時尚敏銳度的美學主理人，也是黎一然最不可或缺的助理與好夥伴。', rel: [['liyiran', '夥伴'], ['luyunxiao', '夥伴'], ['yunyun', '前世淵源']], go: [B.style, B.wear], lock: '三人共同的前世' },
    { id: 'luyunxiao', name: '陸雲霄', en: 'LU YUNXIAO', group: '現世', seal: '霄', role: '黎一然的摯友・陸珩的侄子', text: '重情重義、行動力極強。與黎一然、杏月並肩同行，是彼此最穩固的後盾。', rel: [['liyiran', '摯友'], ['xingyue', '夥伴'], ['luheng', '堂叔'], ['yunyun', '前世淵源']], go: [], lock: '三人共同的前世' },
    { id: 'lizongli', name: '黎總麗', en: 'LI ZONGLI', group: '現世', seal: '麗', role: '黎氏中藥房原主人・黎一然的母親', text: '深諳百草醫理與家族祕辛。在黎一然十二歲那年毫無預警地失蹤，只留下滿室藥香的老藥櫃。', rel: [['liyiran', '兒子']], go: [B.herb], lock: '她去了哪裡，為何離開' },
    { id: 'luheng', name: '陸珩', en: 'LU HENG', group: '現世', seal: '珩', role: '陸珩珠寶主理人・陸雲霄的堂叔', text: '沉穩內斂的高級珠寶鑑定與設計名家，將難以言說的心緒傾注於寶石與金工之中。', rel: [['luyunxiao', '侄子'], ['zhangwanzhen', '塵封的羈絆']], go: [B.gem, B.log], lock: '他與張宛真之間的往事' },
    { id: 'zhangwanzhen', name: '張宛真', en: 'ZHANG WANZHEN', group: '現世', seal: '宛', role: '古藝軒主人', text: '氣質溫婉而堅韌，與舊瓷、古畫和歲月器物相伴。每一件古董，似乎都與陸珩有著千絲萬縷的共鳴。', rel: [['luheng', '塵封的羈絆']], go: [B.old, B.log], lock: '兩人最終走向何方' },
    { id: 'yunyun', name: '雲奫', en: 'ELDER YUN YUN', group: '前世與平行時空', seal: '奫', role: '雲長老・前世關鍵人物', text: '貫穿前世記憶的長者。黎一然、杏月與陸雲霄三人的前世，皆與雲長老有著密不可分的因果。', rel: [['liyiran', '前世淵源'], ['xingyue', '前世淵源'], ['luyunxiao', '前世淵源']], go: [], lock: '雲長老的真正面貌' },
    { id: 'jct', name: 'JCT', en: 'DIMENSION HUNTER', group: '前世與平行時空', seal: 'J', role: '維度獵人・數碼維度創世者', img: 'jct_dimension_bg.webp', text: '黎一然在平行時空的另一個身份，開闢了「數碼維度」。', rel: [['liyiran', '另一個自己']], go: [B.code, B.file], lock: '兩個自己如何產生共鳴' },
    { id: 'endless', name: '無盡神', en: 'THE ENDLESS ONE', group: '太初', seal: '無', role: '太初之「無」', img: 'assets/endless-one.webp', text: '最早感知自身存在的原初意識，早於天地萬物而生，靜觀宇宙萬象之流轉。', rel: [['hasama', '相繼甦醒']], go: [B.origin], lock: '' },
    { id: 'hasama', name: '哈薩瑪', en: 'HASAMA', group: '太初', seal: '有', role: '太初之「有」・讀靈始祖', pics: [['images/hasama-cosmos.webp', '端坐浮石之上的哈薩瑪'], ['images/hasama-study.webp', '執卷而立的哈薩瑪']], text: '隨「有」而生的太初意識，能跨越維度、讀取萬靈的所見、所聞、所感，後世尊其為「讀靈始祖」。', rel: [['endless', '相繼甦醒'], ['liyiran', '讀靈傳承']], go: [B.origin], lock: '他與黎一然之間的關係' }
  ];
})();
