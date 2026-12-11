/* 可编辑的初始菜谱。用量为整道配方，营养为每份示例粗估；支持在页面内修改。 */
(function (root, factory) {
  const data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  else root.MenuSeed = data;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  // 网络菜品参考图；完整来源及校验信息见 assets/dishes/sources.json。
  const photos = {
    "dish-1": {
      "image": "assets/dishes/dish-1.jpg",
      "version": 1,
      "imageCredit": {
        "title": "Hunan cuisine, stir-fried tomato with eggs.jpg",
        "author": "Huangdan2060",
        "license": "CC BY 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
        "source": "https://commons.wikimedia.org/wiki/File:Hunan_cuisine,_stir-fried_tomato_with_eggs.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-2": {
      "image": "assets/dishes/dish-2.jpg",
      "version": 2,
      "imageCredit": {
        "title": "Stir-fried broccoli.jpg",
        "author": "Fumikas Sagisavas",
        "license": "CC0",
        "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        "source": "https://commons.wikimedia.org/wiki/File:Stir-fried_broccoli.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-3": {
      "image": "assets/dishes/dish-3.jpg",
      "version": 1,
      "imageCredit": {
        "title": "可乐鸡翅.jpg",
        "author": "Wuzhiya",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "source": "https://commons.wikimedia.org/wiki/File:%E5%8F%AF%E4%B9%90%E9%B8%A1%E7%BF%85.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-5": {
      "image": "assets/dishes/dish-5.jpg",
      "version": 2,
      "imageCredit": {
        "title": "酸菜鱼 Preserved Mustard Green with Fish - Charming Spice AUD24.80 (4104355401).jpg",
        "author": "Alpha from Melbourne, Australia",
        "license": "CC BY-SA 2.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
        "source": "https://commons.wikimedia.org/wiki/File:%E9%85%B8%E8%8F%9C%E9%B1%BC_Preserved_Mustard_Green_with_Fish_-_Charming_Spice_AUD24.80_(4104355401).jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-10": {
      "image": "assets/dishes/dish-10.jpg",
      "version": 2,
      "imageCredit": {
        "title": "Loumeidish.jpg",
        "author": "Kent Wang from (optional)",
        "license": "CC BY-SA 2.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
        "source": "https://commons.wikimedia.org/wiki/File:Loumeidish.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-13": {
      "image": "assets/dishes/dish-13.jpg",
      "version": 2,
      "imageCredit": {
        "title": "清蒸鲈鱼.jpg",
        "author": "Walter Grassroot",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
        "source": "https://commons.wikimedia.org/wiki/File:%E6%B8%85%E8%92%B8%E9%B2%88%E9%B1%BC.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-16": {
      "image": "assets/dishes/dish-16.jpg",
      "version": 1,
      "imageCredit": {
        "title": "Hunan cuisine, vinegar potato wire.jpg",
        "author": "Huangdan2060",
        "license": "CC BY 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
        "source": "https://commons.wikimedia.org/wiki/File:Hunan_cuisine,_vinegar_potato_wire.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-19": {
      "image": "assets/dishes/dish-19.jpg",
      "version": 1,
      "imageCredit": {
        "title": "Rice bowl with boiled rice, 2008.jpg",
        "author": "DocChewbacca",
        "license": "CC BY-SA 2.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
        "source": "https://commons.wikimedia.org/wiki/File:Rice_bowl_with_boiled_rice,_2008.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-22": {
      "image": "assets/dishes/dish-22.jpg",
      "version": 2,
      "imageCredit": {
        "title": "GD 廣東 Guangdong 汕頭 Shantou 汕特 日日香鵝肉飯店 Ri Ri Xiang Goose Food Restaurant 海鮮 seafood 蒸倉魚 steamed fish December 2023 Red7 01.jpg",
        "author": "Tang HungTze Fat",
        "license": "CC0",
        "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        "source": "https://commons.wikimedia.org/wiki/File:GD_%E5%BB%A3%E6%9D%B1_Guangdong_%E6%B1%95%E9%A0%AD_Shantou_%E6%B1%95%E7%89%B9_%E6%97%A5%E6%97%A5%E9%A6%99%E9%B5%9D%E8%82%89%E9%A3%AF%E5%BA%97_Ri_Ri_Xiang_Goose_Food_Restaurant_%E6%B5%B7%E9%AE%AE_seafood_%E8%92%B8%E5%80%89%E9%AD%9A_steamed_fish_December_2023_Red7_01.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-31": {
      "image": "assets/dishes/dish-31.jpg",
      "version": 1,
      "imageCredit": {
        "title": "Red braised pork (20141106191221).JPG",
        "author": "N509FZ",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "source": "https://commons.wikimedia.org/wiki/File:Red_braised_pork_(20141106191221).JPG",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-32": {
      "image": "assets/dishes/dish-32.jpg",
      "version": 1,
      "imageCredit": {
        "title": "HK CWB 銅鑼灣廣場 Causeway Bay Plaza 太湖海鮮城 Tai Woo Seafood Restaurant food Jan 2017 Lnv2 西蘭花炒蝦仁球 prawn n vegetable.jpg",
        "author": "Loochanguemikar",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "source": "https://commons.wikimedia.org/wiki/File:HK_CWB_%E9%8A%85%E9%91%BC%E7%81%A3%E5%BB%A3%E5%A0%B4_Causeway_Bay_Plaza_%E5%A4%AA%E6%B9%96%E6%B5%B7%E9%AE%AE%E5%9F%8E_Tai_Woo_Seafood_Restaurant_food_Jan_2017_Lnv2_%E8%A5%BF%E8%98%AD%E8%8A%B1%E7%82%92%E8%9D%A6%E4%BB%81%E7%90%83_prawn_n_vegetable.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-33": {
      "image": "assets/dishes/dish-33.jpg",
      "version": 2,
      "imageCredit": {
        "title": "Stir-fried Indian Lettuce.jpg",
        "author": "Ceeseven",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "source": "https://commons.wikimedia.org/wiki/File:Stir-fried_Indian_Lettuce.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-34": {
      "image": "assets/dishes/dish-34.png",
      "version": 4,
      "imageCredit": null
    },
    "dish-35": {
      "image": "assets/dishes/dish-35.png",
      "version": 4,
      "imageCredit": null
    },
    "dish-36": {
      "image": "assets/dishes/dish-36.jpg",
      "version": 1,
      "imageCredit": {
        "title": "Laziji 辣子鸡.jpg",
        "author": "Suginami",
        "license": "CC0",
        "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        "source": "https://commons.wikimedia.org/wiki/File:Laziji_%E8%BE%A3%E5%AD%90%E9%B8%A1.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-37": {
      "image": "assets/dishes/dish-37.jpg",
      "version": 3,
      "imageCredit": {
        "title": "FS 佛山 Foshan 禪城 Chancheng restaurant 晚餐 dinner food 菜湯 vegetable soup May 2023 Px3 01.jpg",
        "author": "Shuma Shuam CHENMIEL",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "source": "https://commons.wikimedia.org/wiki/File:FS_%E4%BD%9B%E5%B1%B1_Foshan_%E7%A6%AA%E5%9F%8E_Chancheng_restaurant_%E6%99%9A%E9%A4%90_dinner_food_%E8%8F%9C%E6%B9%AF_vegetable_soup_May_2023_Px3_01.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。 配图为含其他配料的青菜汤，实际配料按本页配方。"
      }
    },
    "dish-38": {
      "image": "assets/dishes/dish-38.jpg",
      "version": 1,
      "imageCredit": {
        "title": "Steamed Shrimp & Vermicelli in Garlic Sauce (6955843275).jpg",
        "author": "Daniel Lombraña González from Madrid, Spain",
        "license": "CC BY-SA 2.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
        "source": "https://commons.wikimedia.org/wiki/File:Steamed_Shrimp_%26_Vermicelli_in_Garlic_Sauce_(6955843275).jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-39": {
      "image": "assets/dishes/dish-39.jpg",
      "version": 1,
      "imageCredit": {
        "title": "Shandong-Style Braised Prawns.jpg",
        "author": "Zheng Zhou",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "source": "https://commons.wikimedia.org/wiki/File:Shandong-Style_Braised_Prawns.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-40": {
      "image": "assets/dishes/dish-40.jpg",
      "version": 1,
      "imageCredit": {
        "title": "Tomato and egg soup.jpg",
        "author": "NNU-10-HanRongrong",
        "license": "CC BY 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
        "source": "https://commons.wikimedia.org/wiki/File:Tomato_and_egg_soup.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-42": {
      "image": "assets/dishes/dish-42.jpg",
      "version": 3,
      "imageCredit": {
        "title": "Sigeumchi-namul.jpg",
        "author": "쑤기언니",
        "license": "CC BY 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
        "source": "https://commons.wikimedia.org/wiki/File:Sigeumchi-namul.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。 配图为韩式拌菠菜，调味与本页蒜醋汁配方不同。"
      }
    },
    "dish-44": {
      "image": "assets/dishes/dish-44.jpg",
      "version": 1,
      "imageCredit": {
        "title": "糖醋排骨 Sugar and Vinegar Pork Ribs - Chen's Mapo Tofu (1483819272).jpg",
        "author": "Alpha from Melbourne, Australia",
        "license": "CC BY-SA 2.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
        "source": "https://commons.wikimedia.org/wiki/File:%E7%B3%96%E9%86%8B%E6%8E%92%E9%AA%A8_Sugar_and_Vinegar_Pork_Ribs_-_Chen%27s_Mapo_Tofu_(1483819272).jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-46": {
      "image": "assets/dishes/dish-46.jpg",
      "version": 1,
      "imageCredit": {
        "title": "Egg Fried Rice from a Chinese Home.jpg",
        "author": "Tofu fighting",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "source": "https://commons.wikimedia.org/wiki/File:Egg_Fried_Rice_from_a_Chinese_Home.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-48": {
      "image": "assets/dishes/dish-48.png",
      "version": 4,
      "imageCredit": null
    },
    "dish-49": {
      "image": "assets/dishes/dish-49.jpg",
      "version": 1,
      "imageCredit": {
        "title": "Hunan cuisine, fried water spinach.jpg",
        "author": "Huangdan2060",
        "license": "CC BY 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
        "source": "https://commons.wikimedia.org/wiki/File:Hunan_cuisine,_fried_water_spinach.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-50": {
      "image": "assets/dishes/dish-50.png",
      "version": 4,
      "imageCredit": null
    },
    "dish-51": {
      "image": "assets/dishes/dish-51.jpg",
      "version": 2,
      "imageCredit": {
        "title": "Hunan cuisine, fried pork with pepper.jpg",
        "author": "Huangdan2060",
        "license": "CC BY 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
        "source": "https://commons.wikimedia.org/wiki/File:Hunan_cuisine,_fried_pork_with_pepper.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-52": {
      "image": "assets/dishes/dish-52.jpg",
      "version": 3,
      "imageCredit": {
        "title": "2016-08-20 Stir fried beef slices with celery in a Beijing Restaurant anagoria.jpg",
        "author": "Anagoria",
        "license": "CC BY 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
        "source": "https://commons.wikimedia.org/wiki/File:2016-08-20_Stir_fried_beef_slices_with_celery_in_a_Beijing_Restaurant_anagoria.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-55": {
      "image": "assets/dishes/dish-55.jpg",
      "version": 2,
      "imageCredit": {
        "title": "HK 沙田北 Shatin North 石門 Shek Mun 安群街 On Kwan Street 京瑞廣場 Kings Wing Plaza shop 南京金陵湯包 Nanjing Jinling Dumpling Restaurant Feb 2019 SSG 05.jpg",
        "author": "Limsd Parrk Yuewai",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "source": "https://commons.wikimedia.org/wiki/File:HK_%E6%B2%99%E7%94%B0%E5%8C%97_Shatin_North_%E7%9F%B3%E9%96%80_Shek_Mun_%E5%AE%89%E7%BE%A4%E8%A1%97_On_Kwan_Street_%E4%BA%AC%E7%91%9E%E5%BB%A3%E5%A0%B4_Kings_Wing_Plaza_shop_%E5%8D%97%E4%BA%AC%E9%87%91%E9%99%B5%E6%B9%AF%E5%8C%85_Nanjing_Jinling_Dumpling_Restaurant_Feb_2019_SSG_05.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-57": {
      "image": "assets/dishes/dish-57.jpg",
      "version": 2,
      "imageCredit": {
        "title": "HK 海怡半島 South Horizons 住戶俱樂部 Residents Club Dinner Western style Chinese food 東菇 Mushroom Vegetable Jan-2013.JPG",
        "author": "Yadorkdomrau",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
        "source": "https://commons.wikimedia.org/wiki/File:HK_%E6%B5%B7%E6%80%A1%E5%8D%8A%E5%B3%B6_South_Horizons_%E4%BD%8F%E6%88%B6%E4%BF%B1%E6%A8%82%E9%83%A8_Residents_Club_Dinner_Western_style_Chinese_food_%E6%9D%B1%E8%8F%87_Mushroom_Vegetable_Jan-2013.JPG",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-58": {
      "image": "assets/dishes/dish-58.jpg",
      "version": 1,
      "imageCredit": {
        "title": "Fish-flavoured shredded pork at Meizhou Dongpo Restaurant Shangdi (20190808185406).jpg",
        "author": "N509FZ",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "source": "https://commons.wikimedia.org/wiki/File:Fish-flavoured_shredded_pork_at_Meizhou_Dongpo_Restaurant_Shangdi_(20190808185406).jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-60": {
      "image": "assets/dishes/dish-60.jpg",
      "version": 1,
      "imageCredit": {
        "title": "Pine and Crane DTLA - smashed cucumber salad.jpg",
        "author": "Benoît Prieur",
        "license": "CC0",
        "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        "source": "https://commons.wikimedia.org/wiki/File:Pine_and_Crane_DTLA_-_smashed_cucumber_salad.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-61": {
      "image": "assets/dishes/dish-61.jpg",
      "version": 1,
      "imageCredit": {
        "title": "Authentic Mapo Tofu.jpg",
        "author": "Sichuanfoodlover",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "source": "https://commons.wikimedia.org/wiki/File:Authentic_Mapo_Tofu.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-65": {
      "image": "assets/dishes/dish-65.jpg",
      "version": 1,
      "imageCredit": {
        "title": "Tofu with Century Egg.jpg",
        "author": "Tbatb",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "source": "https://commons.wikimedia.org/wiki/File:Tofu_with_Century_Egg.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-67": {
      "image": "assets/dishes/dish-67.png",
      "version": 4,
      "replaces": [
        "assets/dishes/dish-67.jpg"
      ],
      "imageCredit": null
    },
    "dish-68": {
      "image": "assets/dishes/dish-68.jpg",
      "version": 3,
      "imageCredit": {
        "title": "Haemultang.jpg",
        "author": "Brücke-Osteuropa",
        "license": "CC0",
        "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        "source": "https://commons.wikimedia.org/wiki/File:Haemultang.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。 配图为韩式海鲜汤，海鲜品种及配菜可能不同。"
      }
    },
    "dish-71": {
      "image": "assets/dishes/dish-71.jpg",
      "version": 2,
      "imageCredit": {
        "title": "Chicken feet. Hong Kong. (16841735339).jpg",
        "author": "Bernard Spragg. NZ from Christchurch, New Zealand",
        "license": "CC0",
        "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        "source": "https://commons.wikimedia.org/wiki/File:Chicken_feet._Hong_Kong._(16841735339).jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-73": {
      "image": "assets/dishes/dish-73.png",
      "version": 4,
      "imageCredit": null
    },
    "dish-75": {
      "image": "assets/dishes/dish-75.jpg",
      "version": 3,
      "imageCredit": {
        "title": "Galbi-tang.jpg",
        "author": "Korean Culture and Information Service",
        "license": "KOGL Type 1",
        "licenseUrl": "https://www.kogl.or.kr/info/licenseType1.do",
        "source": "https://commons.wikimedia.org/wiki/File:Galbi-tang.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。 配图为韩式牛肋排清汤，含人参、红枣等配料；本页为姜葱清炖版本。"
      }
    },
    "dish-80": {
      "image": "assets/dishes/dish-80.jpg",
      "version": 3,
      "imageCredit": {
        "title": "Korean bean sprout soup-Kongnamulguk-01.jpg",
        "author": "by HapaK at Flickr",
        "license": "CC BY-SA 2.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
        "source": "https://commons.wikimedia.org/wiki/File:Korean_bean_sprout_soup-Kongnamulguk-01.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。 配图为韩式黄豆芽清汤，调味及摆盘可能不同。"
      }
    },
    "dish-81": {
      "image": "assets/dishes/dish-81.jpg",
      "version": 2,
      "imageCredit": {
        "title": "Shrimp-asparagus stir fry (4768616585).jpg",
        "author": "jeffreyw",
        "license": "CC BY 2.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
        "source": "https://commons.wikimedia.org/wiki/File:Shrimp-asparagus_stir_fry_(4768616585).jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-86": {
      "image": "assets/dishes/dish-86.jpg",
      "version": 2,
      "imageCredit": {
        "title": "BOILED OR STEAMED OKRA FROM GARDEN TO TABLE.jpg",
        "author": "Elmer Centeno Guevarra",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "source": "https://commons.wikimedia.org/wiki/File:BOILED_OR_STEAMED_OKRA_FROM_GARDEN_TO_TABLE.jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-88": {
      "image": "assets/dishes/dish-88.jpg",
      "version": 3,
      "imageCredit": {
        "title": "HK 長洲 Cheung Chau 興樂海鮮 Hing Lok Seafoods Restaurant black bean 豆豉 pan fried shell Sept-2013.JPG",
        "author": "Lauyuenkuema3",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
        "source": "https://commons.wikimedia.org/wiki/File:HK_%E9%95%B7%E6%B4%B2_Cheung_Chau_%E8%88%88%E6%A8%82%E6%B5%B7%E9%AE%AE_Hing_Lok_Seafoods_Restaurant_black_bean_%E8%B1%86%E8%B1%89_pan_fried_shell_Sept-2013.JPG",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。 配图为豆豉炒花蛤，调味与本页家常炒法可能不同。"
      }
    },
    "dish-89": {
      "image": "assets/dishes/dish-89.jpg",
      "version": 3,
      "imageCredit": {
        "title": "Spinach Tofu Soup - 菠菜豆腐湯 (Emerald & White Jade Soup - 翡翠白玉湯).jpg",
        "author": "NeoBatfreak",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "source": "https://commons.wikimedia.org/wiki/File:Spinach_Tofu_Soup_-_%E8%8F%A0%E8%8F%9C%E8%B1%86%E8%85%90%E6%B9%AF_(Emerald_%26_White_Jade_Soup_-_%E7%BF%A1%E7%BF%A0%E7%99%BD%E7%8E%89%E6%B9%AF).jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。"
      }
    },
    "dish-91": {
      "image": "assets/dishes/dish-91.jpg",
      "version": 3,
      "imageCredit": {
        "title": "Sichuan's Spicy Green Beans at Sichuan Restaurant, Acton, London (4466367167).jpg",
        "author": "Ewan Munro from London, UK",
        "license": "CC BY-SA 2.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
        "source": "https://commons.wikimedia.org/wiki/File:Sichuan%27s_Spicy_Green_Beans_at_Sichuan_Restaurant,_Acton,_London_(4466367167).jpg",
        "changes": "Wikimedia 缩略图；页面按容器裁切显示，未修改图片文件。 配图为肉末炒四季豆，本页配方采用肉丝。"
      }
    }
  };
  const source = '内置示例配方粗估，未核验；请按实际配方或包装营养表修订';
  const i = (name, amount, unit = 'g', role = '主料') => ({ name, amount, unit, role });
  const seasoning = (...rows) => rows.map(([n, a, u]) => i(n, a, u || 'g', '调味'));
  const make = (id, name, category, emoji, note, prep, cook, ingredients, steps, nutrients, extra = {}) => ({
    id: `dish-${id}`, name, category, emoji, note, prepMinutes: prep, cookMinutes: cook,
    servings: 2, difficulty: '简单', cost: null, image: photos[`dish-${id}`]?.image || '', imageCredit: photos[`dish-${id}`]?.imageCredit || null, photoRevision: photos[`dish-${id}`]?.version || 0, photoReplaces: photos[`dish-${id}`]?.replaces || [],
    ingredients, steps, tastes: ['不辣'], methods: ['炒'], scenes: ['工作日'], tags: [],
    tools: ['炒锅'], allergens: [], substitutions: '',
    nutrition: Object.fromEntries(['calories', 'protein', 'fat', 'carbs', 'fiber', 'sodium'].map((k, j) => [k, nutrients[j] ?? null])),
    nutritionSource: source, createdAt: 1733011200000 + id * 1000, ...extra
  });
  return [
    make(1, '番茄炒蛋', '荤菜', '🍅', '酸甜开胃，最熟悉的家常味道。', 5, 10,
      [i('番茄', 400), i('鸡蛋', 3, '个'), i('小葱', 10, 'g', '辅料'), ...seasoning(['食用油', 15], ['盐', 2], ['白糖', 3])],
      ['番茄切块，小葱切段；鸡蛋打散。', '锅中放一半油，炒熟蛋液后盛出。', '余油炒软番茄，加入鸡蛋、盐和糖，翻炒均匀后撒小葱。'],
      [230, 12, 16, 12, 2, 530], { tastes: ['不辣', '酸甜'], tags: ['下饭', '家常快手'], allergens: ['鸡蛋'], cost: 9, substitutions: '小葱可省略；白糖可按番茄酸度调整。' }),
    make(2, '蒜蓉西兰花', '素菜', '🥦', '清爽的绿色，配什么都合适。', 5, 10,
      [i('西兰花', 400), i('大蒜', 15, 'g', '辅料'), ...seasoning(['食用油', 10], ['盐', 2])],
      ['西兰花切小朵洗净，蒜切末。', '西兰花焯水后沥干。', '热油炒香蒜末，加入西兰花和盐快速翻炒。'],
      [120, 6, 6, 12, 5, 430], { tags: ['家常快手'], cost: 8, substitutions: '可将西兰花换成菜花；焯水后沥干能避免出水。' }),
    make(3, '可乐鸡翅', '荤菜', '🍗', '甜咸焦香，周末餐桌的主角。', 10, 25,
      [i('鸡翅', 500), i('可乐', 250, 'ml', '辅料'), i('生姜', 10, 'g', '辅料'), ...seasoning(['生抽', 15, 'ml'], ['食用油', 8], ['料酒', 10, 'ml'])],
      ['鸡翅表面划口，焯水后洗净沥干。', '少油煎鸡翅至两面金黄，加入姜片、生抽和料酒。', '倒入可乐煮开，转小火煮约 20 分钟，最后收汁并确认熟透。'],
      [465, 30, 28, 23, 0, 670], { tastes: ['不辣', '甜咸'], methods: ['炖'], scenes: ['聚餐', '周末'], tags: ['下饭'], allergens: ['大豆', '小麦'], cost: 24, difficulty: '适中', substitutions: '可使用无糖可乐，风味与营养估算需随配方更新。' }),
    make(5, '酸菜鱼', '荤菜', '🐟', '鱼片滑嫩，酸香汤汁很下饭。', 20, 20,
      [i('鱼肉', 500), i('酸菜', 200), i('生姜', 10, 'g', '辅料'), i('大蒜', 15, 'g', '辅料'), ...seasoning(['食用油', 20], ['盐', 2], ['干辣椒', 5], ['淀粉', 10])],
      ['鱼肉切片，用盐和淀粉抓匀；酸菜切段。', '炒香姜蒜和辣椒，下酸菜翻炒后加水煮开。', '鱼片分散下锅煮熟，出锅前检查鱼片熟度。'],
      [410, 43, 21, 12, 3, 1700], { tastes: ['微辣', '酸香'], methods: ['煮'], scenes: ['聚餐', '周末'], allergens: ['鱼类'], tools: ['汤锅'], cost: 35, difficulty: '适中', substitutions: '可换用鲈鱼或黑鱼；去刺鱼片仍需留意残刺。' }),
    make(9, '凉拌手撕鸡', '凉菜', '🥗', '鸡肉紧实，拌进清爽的黄瓜丝。', 10, 20,
      [i('鸡胸肉', 350), i('黄瓜', 200), i('香菜', 15, 'g', '辅料'), i('大蒜', 10, 'g', '辅料'), ...seasoning(['生抽', 15, 'ml'], ['米醋', 15, 'ml'], ['辣椒油', 10])],
      ['鸡胸肉煮至熟透，放凉后撕成细丝。', '黄瓜切丝，香菜和蒜切碎。', '将所有食材与调味料拌匀，现拌现吃。'],
      [265, 40, 9, 6, 1, 620], { tastes: ['微辣', '酸香'], methods: ['凉拌', '煮'], scenes: ['聚餐', '便当'], allergens: ['大豆', '小麦'], tools: ['汤锅'], cost: 17, substitutions: '不吃香菜可去掉；辣椒油可换少量香油，另需标记芝麻。' }),
    make(10, '卤水拼盘', '凉菜', '🍱', '一锅卤香，把平常食材做得有滋味。', 15, 60,
      [i('牛腱肉', 300), i('豆腐干', 200), i('鸡蛋', 2, '个'), i('生姜', 15, 'g', '辅料'), ...seasoning(['生抽', 30, 'ml'], ['老抽', 10, 'ml'], ['八角', 2], ['白糖', 8])],
      ['牛腱肉焯水，鸡蛋煮熟去壳。', '将牛肉、姜和调料加水煮开，小火卤约 45 分钟。', '加入豆干和鸡蛋，再卤约 15 分钟，确认牛肉熟透后切片。'],
      [490, 49, 24, 18, 2, 1430], { methods: ['卤'], scenes: ['聚餐', '周末'], tags: ['适合备餐'], allergens: ['鸡蛋', '大豆', '小麦'], tools: ['汤锅'], difficulty: '进阶', cost: 40, substitutions: '牛肉大小会影响卤制时间；豆干可换海带，但需调整时长。' }),
    make(13, '清蒸鲈鱼', '荤菜', '🐠', '鲜鱼配葱姜，留住简单的鲜味。', 10, 15,
      [i('鲈鱼', 600), i('小葱', 20, 'g', '辅料'), i('生姜', 20, 'g', '辅料'), ...seasoning(['蒸鱼豉油', 20, 'ml'], ['食用油', 10])],
      ['鱼处理干净，鱼身划口，铺姜片。', '水开后上锅蒸约 12 至 15 分钟，按鱼的大小调整至完全熟透。', '倒掉蒸鱼汁，铺葱丝，淋豉油和热油。'],
      [260, 37, 12, 2, 0, 760], { methods: ['蒸'], scenes: ['聚餐', '周末'], tastes: ['不辣', '清淡'], allergens: ['鱼类', '大豆', '小麦'], tools: ['蒸锅'], cost: 30, substitutions: '可换成鳊鱼；食用时留意鱼刺。' }),
    make(14, '香菇蒸豆腐', '素菜', '🍄', '软嫩豆腐搭配香菇，蒸一蒸就好。', 8, 12,
      [i('嫩豆腐', 400), i('香菇', 150), i('小葱', 10, 'g', '辅料'), ...seasoning(['生抽', 15, 'ml'], ['香油', 5])],
      ['豆腐切块铺盘，香菇切片。', '香菇铺在豆腐上，淋生抽，沸水上锅蒸 12 分钟。', '撒葱花，淋香油。'],
      [180, 15, 10, 9, 2, 530], { methods: ['蒸'], tastes: ['不辣', '清淡'], allergens: ['大豆', '小麦', '芝麻'], tools: ['蒸锅'], cost: 9, substitutions: '香菇可换蟹味菇；香油可省略。' }),
    make(15, '紫菜蛋花汤', '汤羹', '🍲', '十分钟的一碗热汤，鲜香又省事。', 3, 7,
      [i('紫菜', 5), i('鸡蛋', 1, '个'), i('小葱', 10, 'g', '辅料'), ...seasoning(['盐', 2], ['香油', 3])],
      ['鸡蛋打散，小葱切碎。', '锅中水煮开，加入紫菜，缓缓倒入蛋液煮熟。', '加入盐和香油，撒上葱花。'],
      [65, 4, 4, 2, 1, 460], { methods: ['煮'], tastes: ['不辣', '清淡'], tags: ['暖身'], allergens: ['鸡蛋', '芝麻'], tools: ['汤锅'], cost: 4, substitutions: '可加入少量虾皮，需额外标记甲壳类过敏原。' }),
    make(16, '酸辣土豆丝', '素菜', '🥔', '脆爽酸辣，家常下饭好搭档。', 10, 5,
      [i('土豆', 400), i('青椒', 60), i('大蒜', 10, 'g', '辅料'), ...seasoning(['米醋', 20, 'ml'], ['食用油', 12], ['盐', 2], ['干辣椒', 3])],
      ['土豆切细丝，清水冲洗后沥干；青椒切丝。', '热油炒香蒜和辣椒，下土豆丝大火翻炒。', '加入青椒、醋和盐，翻炒至熟且保留脆感。'],
      [230, 4, 7, 39, 4, 450], { tastes: ['微辣', '酸香'], tags: ['下饭'], cost: 6, substitutions: '不吃辣可以省略辣椒与青椒。' }),
    make(17, '南瓜小米粥', '主食', '🎃', '软糯微甜，适合慢慢享用的早晨。', 5, 30,
      [i('南瓜', 300), i('小米', 100)],
      ['南瓜去皮去籽切小块，小米淘洗。', '锅中加水烧开，放入小米和南瓜。', '小火煮约 30 分钟，期间搅拌，按喜好调整浓稠度。'],
      [235, 6, 2, 48, 3, 10], { methods: ['煮'], tastes: ['不辣', '清淡'], scenes: ['早餐', '周末'], tags: ['暖身'], tools: ['汤锅'], cost: 5, substitutions: '小米可换大米，煮制时间与营养数据需相应调整。' }),
    make(18, '花生拌菠菜', '凉菜', '🥜', '菠菜软嫩，花生酥香。', 5, 8,
      [i('菠菜', 350), i('熟花生米', 60), i('大蒜', 10, 'g', '辅料'), ...seasoning(['生抽', 10, 'ml'], ['米醋', 10, 'ml'], ['香油', 5])],
      ['菠菜洗净，沸水焯熟后过凉沥干切段。', '大蒜切末，与生抽、醋和香油混合。', '菠菜拌入料汁，临上桌前加入熟花生米。'],
      [245, 12, 18, 12, 5, 520], { methods: ['凉拌'], tastes: ['不辣', '酸香'], scenes: ['聚餐', '工作日'], allergens: ['花生', '大豆', '小麦', '芝麻'], cost: 8, substitutions: '花生可省略；如更换坚果需重新核对过敏原。' }),
    make(19, '米饭', '主食', '🍚', '每份约一小碗熟米饭（150g），独立搭配，不计入采购清单。', 5, 30,
      [i('大米', 100), i('水', 200, 'ml', '辅料')],
      ['大米淘洗后放入电饭煲，按米种与电饭煲刻度加水。', '使用煮饭程序煮熟，完成后稍焖，拨松米饭。', '原配方约供两人食用，每人约一小碗熟米饭，可按个人食量调整。'],
      [175, 4, 0.5, 39, 0.5, 2], { methods: ['煮'], tastes: ['不辣', '清淡'], scenes: ['工作日', '聚餐', '便当'], tags: ['基础主食', '不计入采购清单'], tools: ['电饭煲'], cost: 1, shoppingExcluded: true, substitutions: '可换成杂粮饭；更换米种或份量后，请相应调整营养估算。' }),
    make(20, '雪菜黄鱼', '荤菜', '🐟', '雪菜与黄鱼同煮，留一碗咸鲜的家常汤汁。', 10, 15,
      [i('黄鱼', 500), i('雪菜', 100), i('冬笋', 100), i('生姜', 10, 'g', '辅料'), ...seasoning(['食用油', 10], ['料酒', 15, 'ml'])],
      ['黄鱼处理干净，雪菜洗净切段，冬笋切片。', '热油煎鱼至两面定形，加入姜片、料酒与热水。', '放入雪菜和笋片，煮至鱼肉熟透，按雪菜咸度调整调味。'],
      [300, 32, 16, 8, 2, 900], { methods: ['煮'], tastes: ['不辣', '咸鲜'], tags: ['宁波家常'], allergens: ['鱼类'], cost: 28, substitutions: '可用小黄鱼；雪菜的咸度不同，先尝味再决定是否加盐。' }),
    make(21, '烧带鱼', '荤菜', '🐟', '家常红烧做法，鱼肉入味，汤汁下饭。', 10, 15,
      [i('带鱼', 500), i('生姜', 10, 'g', '辅料'), i('小葱', 15, 'g', '辅料'), ...seasoning(['食用油', 15], ['生抽', 20, 'ml'], ['料酒', 15, 'ml'], ['白糖', 5], ['米醋', 10, 'ml'])],
      ['带鱼清理后切段、擦干水分，姜切片。', '热油将带鱼煎至两面定形，加入姜葱和料酒。', '加入生抽、糖、醋与少量水，烧至鱼肉熟透并适当收汁。'],
      [360, 34, 21, 8, 0, 750], { methods: ['红烧'], tastes: ['不辣', '咸鲜'], tags: ['红烧带鱼', '下饭'], allergens: ['鱼类', '大豆', '小麦'], cost: 25, substitutions: '想吃清淡些可减少酱油与用油；留意鱼刺。' }),
    make(22, '清蒸鲳鱼', '荤菜', '🐟', '葱姜清蒸，保留鲳鱼的鲜味。', 10, 15,
      [i('鲳鱼', 500), i('生姜', 15, 'g', '辅料'), i('小葱', 20, 'g', '辅料'), ...seasoning(['蒸鱼豉油', 15, 'ml'], ['料酒', 10, 'ml'], ['食用油', 5])],
      ['鲳鱼处理干净，鱼身划浅口，铺上姜片和葱段。', '淋料酒，水开后上锅蒸至鱼肉完全熟透，按鱼大小调整时间。', '倒去盘中汁水，淋豉油，铺葱丝并浇少量热油。'],
      [260, 35, 12, 3, 0, 650], { methods: ['蒸'], tastes: ['不辣', '清淡'], tools: ['蒸锅'], allergens: ['鱼类', '大豆', '小麦'], cost: 30, substitutions: '可使用金鲳鱼或银鲳鱼，蒸制时间随大小调整。' }),
    make(23, '葱油蛏子', '荤菜', '🐚', '蛏子鲜嫩，配一勺热葱油就很香。', 10, 8,
      [i('蛏子', 600), i('小葱', 25, 'g', '辅料'), i('生姜', 10, 'g', '辅料'), ...seasoning(['食用油', 10], ['生抽', 15, 'ml'], ['料酒', 10, 'ml'])],
      ['蛏子提前吐沙并清洗干净，葱切丝，姜切片。', '沸水放姜和料酒，加入蛏子煮至开口且肉熟透后装盘。', '淋上生抽，铺葱丝，浇热油激出香气。'],
      [190, 22, 8, 8, 0, 780], { methods: ['煮', '葱油'], tastes: ['不辣', '咸鲜'], allergens: ['贝类', '大豆', '小麦'], cost: 22, substitutions: '标注的准备时间不含吐沙，购买时可选已吐沙的蛏子。' }),
    make(24, '葱油梭子蟹', '荤菜', '🦀', '清蒸后淋葱油，鲜甜的蟹肉配浓郁葱香。', 15, 15,
      [i('梭子蟹', 600), i('小葱', 25, 'g', '辅料'), i('生姜', 15, 'g', '辅料'), ...seasoning(['食用油', 12], ['生抽', 15, 'ml'], ['料酒', 15, 'ml'])],
      ['梭子蟹清洗，去鳃等不能食用的部分，切块摆盘。', '铺姜片、淋料酒，水开后蒸至蟹肉完全熟透。', '淋生抽、撒葱丝，再浇少量热油。'],
      [250, 31, 11, 7, 0, 900], { methods: ['蒸', '葱油'], tastes: ['不辣', '咸鲜'], scenes: ['聚餐', '周末'], tools: ['蒸锅'], allergens: ['甲壳类', '蟹', '大豆', '小麦'], cost: 45, substitutions: '蟹的大小和季节影响价格及蒸制时间，按实际食材调整。' }),
    make(25, '雪菜炒毛豆', '素菜', '🫛', '毛豆清香，雪菜咸鲜，简单又下饭。', 5, 10,
      [i('毛豆仁', 250), i('雪菜', 100), ...seasoning(['食用油', 10], ['白糖', 2])],
      ['毛豆仁洗净，雪菜洗净切碎。', '热油下毛豆翻炒，加少量水焖至毛豆充分熟透。', '加入雪菜继续翻炒，少量糖提味，按咸度决定是否补盐。'],
      [235, 15, 13, 16, 6, 650], { tastes: ['不辣', '咸鲜'], tags: ['宁波家常', '下饭'], allergens: ['大豆'], cost: 8, substitutions: '使用冷冻毛豆仁也可以，烹饪前按包装说明处理。' }),
    make(26, '油焖笋', '素菜', '🎋', '鲜笋焖入酱汁，咸甜爽脆。', 10, 15,
      [i('鲜笋', 450), ...seasoning(['食用油', 20], ['生抽', 20, 'ml'], ['老抽', 5, 'ml'], ['白糖', 10])],
      ['鲜笋去壳切条，焯水后沥干。', '热油煸炒笋条，加入生抽、老抽和糖。', '加少量水小火焖至熟透入味，最后收汁。'],
      [190, 5, 11, 20, 5, 850], { methods: ['焖'], tastes: ['不辣', '甜咸'], allergens: ['大豆', '小麦'], cost: 12, substitutions: '雷笋、春笋、冬笋均可，先按笋种处理并煮熟。' }),
    make(27, '葱油芋艿', '素菜', '🥔', '芋艿软糯，裹一层温润的葱香。', 10, 20,
      [i('芋艿', 500), i('小葱', 25, 'g', '辅料'), ...seasoning(['食用油', 15], ['盐', 2])],
      ['芋艿洗净蒸煮至熟透，放至不烫手后去皮切块。', '热油炒香葱白，加入芋艿和少量水。', '轻轻翻动至入味，加盐并撒葱绿。'],
      [285, 5, 8, 48, 5, 420], { methods: ['煮', '炒'], tastes: ['不辣', '清淡'], cost: 9, substitutions: '削生芋艿时可戴手套；切块大小会影响蒸煮时间。' }),
    make(28, '萝卜丝鲫鱼汤', '汤羹', '🥣', '鲫鱼与萝卜丝慢煮，一碗清鲜热汤。', 15, 20,
      [i('鲫鱼', 500), i('白萝卜', 300), i('生姜', 15, 'g', '辅料'), i('小葱', 15, 'g', '辅料'), ...seasoning(['食用油', 10], ['盐', 3], ['料酒', 15, 'ml'])],
      ['鲫鱼处理干净并擦干，白萝卜切细丝。', '油锅煎鱼至两面定形，加入姜、料酒与热水。', '放萝卜丝煮至鱼肉和萝卜均熟透，加盐撒葱，食用时留意细刺。'],
      [255, 30, 12, 9, 2, 680], { methods: ['煮'], tastes: ['不辣', '清淡'], tags: ['暖身'], tools: ['汤锅', '炒锅'], allergens: ['鱼类'], cost: 18, substitutions: '萝卜丝可换萝卜片，适当增加煮制时间。' }),
    make(29, '萝卜烧肉', '荤菜', '🥩', '萝卜吸饱肉汁，咸鲜软糯。', 10, 50,
      [i('五花肉', 300), i('白萝卜', 450), i('生姜', 15, 'g', '辅料'), ...seasoning(['生抽', 20, 'ml'], ['老抽', 5, 'ml'], ['料酒', 15, 'ml'], ['白糖', 8])],
      ['五花肉切块焯水，萝卜去皮切块。', '锅中煸出肉的部分油脂，加入姜、料酒、酱油和糖。', '加热水焖约 30 分钟，再放萝卜焖至肉和萝卜软熟，收汁。'],
      [610, 20, 51, 19, 3, 850], { methods: ['红烧'], tastes: ['不辣', '甜咸'], allergens: ['大豆', '小麦'], cost: 22, substitutions: '可用带少量肥肉的前腿肉替代，按肉块大小调整炖煮时间。' }),
    make(30, '番茄牛腩', '荤菜', '🍅', '番茄酸甜，牛腩软烂，适合慢炖的一餐。', 15, 90,
      [i('牛腩', 450), i('番茄', 400), i('洋葱', 100, 'g', '辅料'), i('生姜', 15, 'g', '辅料'), ...seasoning(['食用油', 10], ['生抽', 15, 'ml'], ['盐', 2], ['料酒', 15, 'ml'])],
      ['牛腩切块焯水，番茄和洋葱切块。', '炒香姜和洋葱，加一半番茄炒出汁，加入牛腩和调味料。', '加热水小火炖至牛腩软熟，再加剩余番茄煮透，按口味调盐。'],
      [490, 39, 30, 17, 4, 800], { methods: ['炖'], tastes: ['不辣', '酸甜'], scenes: ['周末', '聚餐'], tools: ['炖锅'], allergens: ['大豆', '小麦'], difficulty: '适中', cost: 45, substitutions: '用压力锅可缩短时间，按设备说明设置，不直接套用普通锅时长。' }),
    make(31, '红烧肉', '荤菜', '🥩', '酱香浓郁的家常硬菜，配米饭很合适。', 10, 70,
      [i('五花肉', 450), i('生姜', 15, 'g', '辅料'), i('小葱', 15, 'g', '辅料'), ...seasoning(['生抽', 25, 'ml'], ['老抽', 8, 'ml'], ['冰糖', 15], ['料酒', 20, 'ml'], ['八角', 2])],
      ['五花肉切块焯水后沥干，姜切片。', '锅中煸肉至微黄，加入冰糖、姜葱、八角及酱油、料酒。', '加入热水，小火焖炖至肉软熟，最后适当收浓汤汁。'],
      [850, 28, 75, 15, 0, 1100], { methods: ['红烧'], tastes: ['不辣', '甜咸'], scenes: ['周末', '聚餐'], allergens: ['大豆', '小麦'], tools: ['炖锅'], difficulty: '适中', cost: 28, substitutions: '可减少冰糖；按个人食量分餐，营养估算随实际肥瘦比例变化。' }),
    make(32, '虾仁炒西兰花', '荤菜', '🥦', '虾仁鲜嫩，西兰花清爽，快手荤素搭配。', 10, 8,
      [i('虾仁', 250), i('西兰花', 300), i('大蒜', 10, 'g', '辅料'), ...seasoning(['食用油', 10], ['盐', 2], ['料酒', 10, 'ml'], ['淀粉', 5])],
      ['虾仁清理后拌料酒和淀粉，西兰花切小朵焯水。', '油锅炒香蒜末，加入虾仁炒至变色。', '放入西兰花和盐，翻炒至虾仁完全熟透。'],
      [215, 29, 7, 12, 4, 620], { tastes: ['不辣', '清淡'], allergens: ['甲壳类', '虾'], cost: 25, substitutions: '可用菜花替换西兰花；虾仁需充分解冻并沥干。' }),
    make(33, '蒜蓉油麦菜', '素菜', '🥬', '蒜香清爽，配一碗米饭和荤菜刚刚好。', 5, 5,
      [i('油麦菜', 400), i('大蒜', 20, 'g', '辅料'), ...seasoning(['食用油', 12], ['盐', 2])],
      ['油麦菜洗净切段，蒜切末。', '热油下蒜末炒出香味，先放菜梗后放菜叶。', '快速翻炒至熟，加盐后出锅。'],
      [110, 3, 7, 8, 3, 430], { tastes: ['不辣', '清淡'], cost: 6, substitutions: '可用生菜替换，按叶片厚薄调整炒制时间。' }),
    make(34, '醋溜白菜', '素菜', '🥬', '白菜脆嫩，酸香开胃。', 8, 7,
      [i('白菜', 500), i('大蒜', 15, 'g', '辅料'), ...seasoning(['食用油', 12], ['米醋', 25, 'ml'], ['生抽', 10, 'ml'], ['白糖', 5], ['淀粉', 5], ['干辣椒', 2])],
      ['白菜梗叶分开切，蒜切末，将醋、生抽、糖和淀粉加少量水调匀。', '热油炒香蒜和辣椒，先炒菜梗，再下菜叶。', '炒熟后沿锅边倒入料汁，快速翻匀出锅。'],
      [145, 4, 7, 17, 4, 500], { tastes: ['微辣', '酸香'], allergens: ['大豆', '小麦'], cost: 5, substitutions: '不吃辣可去掉干辣椒，醋量按口味调整。' }),
    make(35, '玉米排骨汤', '汤羹', '🌽', '玉米清甜，排骨汤鲜，一锅慢煮的温暖。', 10, 60,
      [i('排骨', 400), i('玉米', 300), i('胡萝卜', 150), i('生姜', 15, 'g', '辅料'), ...seasoning(['盐', 3], ['料酒', 15, 'ml'])],
      ['排骨焯水洗净，玉米切段，胡萝卜切块。', '排骨与姜、料酒加水煮开，转小火煮约 40 分钟。', '放玉米和胡萝卜继续煮至全部熟透、排骨软熟，最后加盐。'],
      [490, 29, 27, 32, 5, 750], { methods: ['炖'], tastes: ['不辣', '清淡'], scenes: ['周末', '聚餐'], tags: ['暖身'], tools: ['汤锅'], cost: 28, substitutions: '可加入山药，按块大小分批下锅。' }),
    make(36, '辣子鸡', '荤菜', '🌶️', '鸡块香辣酥香，适合喜欢重口味的一餐。', 15, 20,
      [i('鸡腿肉', 450), i('干辣椒', 30, 'g', '辅料'), i('大蒜', 15, 'g', '辅料'), i('生姜', 10, 'g', '辅料'), ...seasoning(['食用油', 30], ['生抽', 15, 'ml'], ['料酒', 15, 'ml'], ['花椒', 3], ['盐', 2], ['淀粉', 15])],
      ['鸡腿肉切小块，加入生抽、料酒、盐和淀粉拌匀。', '用适量油将鸡块分批煎炸至表面金黄、内部熟透，盛出。', '留少量底油炒香姜蒜、花椒和辣椒，倒回鸡块翻炒入味。'],
      [510, 36, 34, 14, 3, 950], { tastes: ['香辣', '重口味'], scenes: ['聚餐', '周末'], allergens: ['大豆', '小麦'], difficulty: '适中', cost: 24, substitutions: '家常版采用少油煎炸；辣椒和花椒可按口味减少。' }),
    make(37, '青菜汤', '汤羹', '🥬', '简单一碗青菜汤，清鲜顺口。', 5, 5,
      [i('青菜', 300), i('生姜', 5, 'g', '辅料'), ...seasoning(['食用油', 5], ['盐', 2])],
      ['青菜洗净切段，菜梗与叶子分开。', '少油炒香姜丝，加水煮开。', '先放菜梗再放菜叶，煮熟后加盐。'],
      [60, 3, 3, 6, 3, 430], { methods: ['煮'], tastes: ['不辣', '清淡'], tools: ['汤锅'], cost: 3, substitutions: '可加入豆腐或鸡蛋，修改配方时同时补上对应过敏原。' }),
    make(38, '蒜蓉粉丝虾', '荤菜', '🦐', '虾鲜、蒜香与吸满汤汁的粉丝，一盘蒸出来。', 15, 12,
      [i('虾', 400), i('干粉丝', 80), i('大蒜', 40, 'g', '辅料'), i('小葱', 10, 'g', '辅料'), ...seasoning(['食用油', 12], ['生抽', 20, 'ml'], ['蚝油', 10], ['白糖', 3])],
      ['粉丝按包装说明泡软，虾开背去虾线，蒜切末。', '少油炒香一半蒜末，与剩余蒜及调味料拌匀。', '盘底铺粉丝，上摆虾和蒜蓉，加少量水，沸水蒸至虾熟透后撒葱。'],
      [390, 29, 10, 46, 1, 1100], { methods: ['蒸'], tastes: ['不辣', '咸鲜'], tools: ['蒸锅'], allergens: ['甲壳类', '虾', '贝类', '大豆', '小麦'], cost: 32, substitutions: '粉丝泡发时间另计；蚝油可省略，调味按实际品牌核对。' }),
    make(39, '红烧大虾', '荤菜', '🦐', '虾壳煸出香气，裹上咸甜酱汁。', 10, 10,
      [i('大虾', 500), i('生姜', 10, 'g', '辅料'), i('大蒜', 15, 'g', '辅料'), ...seasoning(['食用油', 15], ['生抽', 20, 'ml'], ['料酒', 15, 'ml'], ['白糖', 8])],
      ['大虾剪去虾须，开背去虾线并擦干。', '热油煸香姜蒜，放虾煎炒至变色。', '加入料酒、生抽、糖及少量水，烧至虾熟透后收汁。'],
      [300, 39, 11, 12, 0, 1000], { methods: ['红烧'], tastes: ['不辣', '甜咸'], allergens: ['甲壳类', '虾', '大豆', '小麦'], cost: 35, substitutions: '可改用去壳虾仁，缩短加热时间并确认熟透。' }),
    make(40, '番茄蛋花汤', '汤羹', '🍅', '番茄酸甜，蛋花轻柔，快手配汤。', 5, 8,
      [i('番茄', 300), i('鸡蛋', 2, '个'), i('小葱', 10, 'g', '辅料'), ...seasoning(['食用油', 5], ['盐', 2])],
      ['番茄切块，鸡蛋打散，小葱切碎。', '少油炒软番茄，加水煮出味道。', '缓缓淋入蛋液煮熟，加盐并撒葱花。'],
      [130, 8, 8, 9, 2, 500], { methods: ['煮'], tastes: ['不辣', '酸甜'], tools: ['汤锅'], allergens: ['鸡蛋'], cost: 5, substitutions: '喜欢浓一些可多炒一会儿番茄，不必额外加糖。' }),
    make(41, '炒山药', '素菜', '🥔', '山药清脆，搭配木耳和胡萝卜的家常版。', 12, 8,
      [i('山药', 300), i('鲜木耳', 100), i('胡萝卜', 80), i('大蒜', 10, 'g', '辅料'), ...seasoning(['食用油', 10], ['盐', 2])],
      ['山药去皮切片，胡萝卜切片，鲜木耳洗净撕小朵。', '木耳与山药分别焯熟，沥干备用。', '热油炒香蒜末和胡萝卜，加入山药、木耳与盐翻炒均匀。'],
      [165, 5, 6, 25, 5, 450], { tastes: ['不辣', '清淡'], tags: ['清炒山药'], cost: 10, substitutions: '可只用山药清炒；处理山药时可戴手套。' }),
    make(42, '凉拌菠菜', '凉菜', '🥬', '焯熟的菠菜拌蒜醋汁，清爽开胃。', 8, 5,
      [i('菠菜', 400), i('大蒜', 15, 'g', '辅料'), ...seasoning(['生抽', 10, 'ml'], ['米醋', 15, 'ml'], ['香油', 5])],
      ['菠菜洗净，在沸水中焯熟，沥干后放凉。', '蒜切末，与生抽、米醋和香油拌成料汁。', '菠菜切段，拌入料汁后食用。'],
      [90, 6, 4, 9, 5, 500], { methods: ['凉拌'], tastes: ['不辣', '酸香'], allergens: ['大豆', '小麦', '芝麻'], cost: 5, substitutions: '本配方不加花生；如自行添加，请同步标记花生过敏原。' }),
    make(43, '炒藕片', '素菜', '🪷', '莲藕薄切快炒，清脆爽口。', 8, 7,
      [i('莲藕', 400), i('大蒜', 10, 'g', '辅料'), i('小葱', 10, 'g', '辅料'), ...seasoning(['食用油', 12], ['米醋', 10, 'ml'], ['盐', 2])],
      ['莲藕去皮切薄片，用清水冲洗并沥干。', '热油炒香蒜末，加入藕片翻炒，按需要加少量水。', '炒至熟后加盐和米醋，撒葱花出锅。'],
      [205, 5, 7, 34, 5, 430], { tastes: ['不辣', '清淡'], cost: 8, substitutions: '喜欢酸辣口味可加入辣椒，原配方为不辣清炒版。' }),
    make(44, '糖醋排骨', '荤菜', '🍖', '酸甜酱汁包住软熟排骨，家常下饭菜。', 10, 45,
      [i('排骨', 450), i('生姜', 15, 'g', '辅料'), ...seasoning(['食用油', 10], ['生抽', 20, 'ml'], ['米醋', 30, 'ml'], ['白糖', 25], ['料酒', 15, 'ml'])],
      ['排骨切段焯水后洗净沥干，姜切片。', '少油煎排骨至微黄，加入姜、料酒、生抽、糖和一半醋。', '加热水焖至排骨软熟，加入剩余醋后收汁，按口味调整酸甜。'],
      [600, 32, 41, 26, 0, 850], { methods: ['焖'], tastes: ['不辣', '酸甜'], scenes: ['周末', '聚餐'], allergens: ['大豆', '小麦'], cost: 28, substitutions: '可减少糖量；不同米醋酸度有差异，分次加入。' }),
    make(45, '香肠炒荷兰豆', '荤菜', '🫛', '香肠咸香，荷兰豆爽脆。', 8, 7,
      [i('香肠', 150), i('荷兰豆', 250), i('大蒜', 10, 'g', '辅料'), ...seasoning(['食用油', 8], ['盐', 1])],
      ['荷兰豆去筋洗净，香肠按包装说明蒸煮熟后切片。', '荷兰豆焯至熟，热油炒香蒜末和香肠。', '加入荷兰豆翻炒均匀，尝味后少量补盐。'],
      [370, 18, 27, 14, 4, 1050], { tastes: ['不辣', '咸鲜'], allergens: ['大豆', '小麦'], cost: 18, substitutions: '香肠配方因品牌而异，请按包装修订过敏原和营养值；准备时间不含生香肠预熟。' }),
    make(46, '蛋炒饭', '主食', '🍳', '米饭炒得松散，蛋香葱香都在一碗里。', 5, 8,
      [i('熟米饭', 350), i('鸡蛋', 2, '个'), i('胡萝卜', 80, 'g', '辅料'), i('小葱', 15, 'g', '辅料'), ...seasoning(['食用油', 12], ['盐', 2])],
      ['熟米饭拨散，鸡蛋打散，胡萝卜与葱切碎。', '热油炒熟鸡蛋后拨开，炒熟胡萝卜。', '加入米饭翻炒至受热均匀、松散且热透，加盐与葱花。'],
      [390, 12, 13, 56, 2, 530], { tastes: ['不辣', '咸鲜'], scenes: ['工作日', '一人食', '便当'], tags: ['需提前备饭'], allergens: ['鸡蛋'], cost: 6, substitutions: '以已有熟米饭为前提；可添加豌豆或玉米粒，份量按个人食量调整。' }),
    make(47, '衢州炒粉', '主食', '🍜', '家常肉丝青菜版，粉干松散，微辣有锅气。', 15, 10,
      [i('粉干', 180), i('猪肉', 150), i('青菜', 150), i('豆芽', 100), i('大蒜', 15, 'g', '辅料'), i('辣椒', 15, 'g', '辅料'), ...seasoning(['食用油', 15], ['生抽', 20, 'ml'], ['料酒', 10, 'ml'])],
      ['粉干按包装说明泡软或煮至适合炒制，沥干；猪肉切丝，蔬菜切好。', '热油炒香蒜和辣椒，下肉丝炒熟，再放青菜和豆芽。', '蔬菜炒熟后加入粉干、生抽和料酒，翻拌至粉干熟透、松散入味。'],
      [550, 24, 17, 75, 4, 850], { tastes: ['微辣', '咸鲜'], scenes: ['工作日', '一人食'], tags: ['家常版'], allergens: ['大豆', '小麦'], cost: 14, substitutions: '配菜可用包菜或芹菜替换；粉干预处理时间以包装说明为准。' }),
    make(48, '徐福烩饭', '主食', '🍛', '鸡腿肉蔬菜家常版，一锅焖出肉香和米香。', 15, 35,
      [i('大米', 150), i('鸡腿肉', 250), i('南瓜', 150), i('土豆', 150), i('胡萝卜', 100), i('洋葱', 100), i('大蒜', 10, 'g', '辅料'), ...seasoning(['食用油', 10], ['生抽', 15, 'ml'], ['蜂蜜', 8], ['黑胡椒', 1], ['盐', 1])],
      ['大米淘洗，鸡腿肉和蔬菜切小块，洋葱切丁。', '锅中少油炒香洋葱和蒜，加入鸡肉炒至变色，再放蔬菜和调味料。', '转入电饭煲，加入米和按设备刻度调整的水，启动煮饭程序。', '确认米饭、鸡肉和蔬菜全部熟透后焖片刻，拌入蜂蜜并翻松。'],
      [690, 31, 23, 90, 6, 800], { methods: ['焖'], tastes: ['不辣', '甜咸'], scenes: ['周末', '一人食', '便当'], tags: ['鸡腿肉蔬菜家常版'], tools: ['炒锅', '电饭煲'], allergens: ['大豆', '小麦'], cost: 22, substitutions: '此为可编辑的家庭配方，配菜可灵活替换；设备程序时长可能不同。' }),
    make(49, '清炒空心菜', '素菜', '🥬', '蒜香快炒，菜梗爽脆、菜叶清嫩。', 5, 5,
      [i('空心菜', 400), i('大蒜', 20, 'g', '辅料'), ...seasoning(['食用油', 12], ['盐', 2])],
      ['空心菜择洗干净，梗叶切段，蒜切末。', '热油炒香蒜末，先下菜梗翻炒。', '加入菜叶快速炒熟，加盐出锅。'],
      [120, 5, 7, 9, 4, 450], { tastes: ['不辣', '清淡'], cost: 5, substitutions: '可加腐乳改成腐乳空心菜，同时补充大豆等过敏原。' }),
    make(50, '香菇滑鸡', '荤菜', '🍄', '香菇鲜香，鸡肉滑嫩的蒸制家常版。', 15, 20,
      [i('鸡腿肉', 400), i('鲜香菇', 150), i('生姜', 10, 'g', '辅料'), i('小葱', 10, 'g', '辅料'), ...seasoning(['生抽', 15, 'ml'], ['料酒', 10, 'ml'], ['淀粉', 10], ['食用油', 8], ['盐', 1])],
      ['鸡腿肉切块，香菇切片，姜切丝。', '鸡肉加生抽、料酒、淀粉、油和盐抓匀，与香菇、姜丝一起铺盘。', '沸水上锅蒸至鸡肉完全熟透，按块大小调整时间，最后撒葱。'],
      [390, 34, 24, 11, 2, 800], { methods: ['蒸'], tastes: ['不辣', '咸鲜'], tools: ['蒸锅'], allergens: ['大豆', '小麦'], cost: 22, substitutions: '可用鸡胸肉替换，避免蒸过头；干香菇需另计泡发时间。' }),
    make(51, '辣椒炒肉', '荤菜', '🌶️', '辣椒炒出香气，肉片咸香下饭。', 10, 8,
      [i('猪肉', 250), i('青椒', 200), i('大蒜', 15, 'g', '辅料'), ...seasoning(['食用油', 12], ['生抽', 15, 'ml'], ['料酒', 10, 'ml'], ['盐', 1])],
      ['猪肉切薄片，青椒切块，蒜拍碎。', '锅中先煸炒青椒至断生后盛出，再炒熟肉片。', '加入蒜、料酒、生抽和青椒，翻炒至全部熟透，按口味调盐。'],
      [370, 25, 26, 9, 3, 700], { tastes: ['香辣', '咸鲜'], tags: ['下饭'], allergens: ['大豆', '小麦'], cost: 16, substitutions: '辣度取决于青椒品种；使用五花肉时减少额外用油。' }),
    make(52, '牛肉炒芹菜', '荤菜', '🥩', '牛肉滑嫩，芹菜清香爽口。', 12, 8,
      [i('牛肉', 250), i('芹菜', 250), i('生姜', 10, 'g', '辅料'), ...seasoning(['食用油', 15], ['生抽', 15, 'ml'], ['料酒', 10, 'ml'], ['淀粉', 8], ['盐', 1])],
      ['牛肉逆纹切薄片，拌生抽、料酒和淀粉；芹菜切段。', '热油炒牛肉至变色后盛出，锅中炒香姜丝和芹菜。', '倒回牛肉，翻炒至熟透，加盐调味。'],
      [300, 31, 16, 9, 3, 700], { tastes: ['不辣', '咸鲜'], allergens: ['大豆', '小麦'], cost: 25, substitutions: '可用香芹或西芹，较粗的芹菜梗可先焯水。' }),
    make(53, '韭菜炒蛋', '荤菜', '🍳', '韭菜鲜香，鸡蛋蓬松，十来分钟的家常菜。', 5, 7,
      [i('韭菜', 250), i('鸡蛋', 3, '个'), ...seasoning(['食用油', 12], ['盐', 2])],
      ['韭菜洗净沥干切段，鸡蛋加少量盐打散。', '热油炒熟鸡蛋后盛出。', '下韭菜翻炒至熟，加入鸡蛋和余盐翻匀。'],
      [230, 13, 17, 7, 3, 580], { tastes: ['不辣', '咸鲜'], allergens: ['鸡蛋'], cost: 6, substitutions: '韭菜沥干后再炒，减少锅中出水。' }),
    make(54, '丝瓜蛋花汤', '汤羹', '🥣', '丝瓜清甜，蛋花柔嫩的一碗配汤。', 8, 8,
      [i('丝瓜', 350), i('鸡蛋', 2, '个'), ...seasoning(['食用油', 5], ['盐', 2])],
      ['丝瓜去皮切块，鸡蛋打散。', '少油翻炒丝瓜，加水煮至丝瓜熟软。', '淋入蛋液煮熟，加盐后出锅。'],
      [130, 8, 8, 9, 2, 500], { methods: ['煮'], tastes: ['不辣', '清淡'], tools: ['汤锅'], allergens: ['鸡蛋'], cost: 6, substitutions: '也可加入少量豆腐，修改后补充大豆过敏原。' }),
    make(55, '葱爆牛肉', '荤菜', '🥩', '大葱炒出甜香，牛肉薄切快炒。', 12, 8,
      [i('牛肉', 300), i('大葱', 200), i('生姜', 10, 'g', '辅料'), ...seasoning(['食用油', 15], ['生抽', 20, 'ml'], ['料酒', 15, 'ml'], ['淀粉', 8], ['白糖', 3])],
      ['牛肉逆纹切薄片，用一半生抽、料酒和淀粉抓匀；大葱斜切段。', '热油将牛肉炒至变色后盛出，锅中炒香姜与大葱。', '牛肉回锅，加入剩余生抽和糖，快速翻炒至牛肉熟透。'],
      [335, 34, 17, 12, 2, 850], { tastes: ['不辣', '咸鲜'], tags: ['大葱炒牛肉', '下饭'], allergens: ['大豆', '小麦'], cost: 28, substitutions: '可选牛里脊或牛腿肉；大葱以葱白为主，斜切后更易入味。' }),
    make(56, '凉拌菜', '凉菜', '🥗', '黄瓜、胡萝卜和木耳的清爽拼拌家常版。', 12, 5,
      [i('黄瓜', 250), i('胡萝卜', 100), i('鲜木耳', 150), i('大蒜', 15, 'g', '辅料'), ...seasoning(['生抽', 15, 'ml'], ['米醋', 20, 'ml'], ['香油', 5], ['白糖', 3])],
      ['黄瓜洗净切丝，胡萝卜切丝，鲜木耳洗净撕小朵。', '木耳和胡萝卜分别焯熟，沥干放凉。', '蒜切末，与调味料拌成料汁，加入全部食材拌匀，现拌现吃。'],
      [115, 4, 4, 18, 6, 600], { methods: ['凉拌'], tastes: ['不辣', '酸香'], tags: ['黄瓜木耳胡萝卜家常版'], allergens: ['大豆', '小麦', '芝麻'], cost: 8, substitutions: '可按喜好换配菜；增加花生、豆皮等食材时，同步补充过敏原。' }),
    make(57, '香菇炒青菜', '素菜', '🥬', '香菇鲜香，青菜清爽，日常百搭的小炒。', 8, 7,
      [i('青菜', 350), i('鲜香菇', 150), i('大蒜', 10, 'g', '辅料'), ...seasoning(['食用油', 12], ['盐', 2])],
      ['青菜洗净，梗叶分开切；香菇切片，蒜切末。', '热油炒香蒜末，下香菇翻炒，加少量水焖至熟。', '先放青菜梗、再下菜叶，翻炒至熟，加盐调味。'],
      [130, 5, 7, 13, 5, 450], { tastes: ['不辣', '清淡'], cost: 7, substitutions: '可使用小白菜或上海青；干香菇需提前泡发并另计准备时间。' }),
    make(58, '鱼香肉丝', '荤菜', '🥢', '肉丝搭配笋丝与木耳，酸甜微辣的家常下饭菜。', 15, 10,
      [i('猪肉', 250), i('冬笋', 100), i('鲜木耳', 100), i('胡萝卜', 80), i('大蒜', 15, 'g', '辅料'), i('生姜', 10, 'g', '辅料'), ...seasoning(['食用油', 15], ['豆瓣酱', 15], ['生抽', 10, 'ml'], ['米醋', 20, 'ml'], ['白糖', 12], ['淀粉', 10], ['料酒', 10, 'ml'])],
      ['猪肉切丝，用料酒与一半淀粉抓匀；笋、木耳、胡萝卜切丝，笋与木耳先焯熟。', '生抽、醋、糖、余下淀粉加少量水调成料汁；热油炒熟肉丝后盛出。', '锅中炒香姜蒜与豆瓣酱，下配菜炒熟，加入肉丝和料汁，翻炒均匀至全部熟透。'],
      [395, 28, 21, 25, 4, 1050], { tastes: ['微辣', '酸甜'], tags: ['下饭', '家常版'], allergens: ['大豆', '小麦'], cost: 18, substitutions: '笋丝可用青椒丝替换；豆瓣酱和调味料按实际品牌核对成分。' }),
    make(59, '木耳炒腐竹', '素菜', '🥢', '腐竹吸满鲜汁，搭配爽脆木耳和青椒。', 10, 10,
      [i('干腐竹', 80), i('鲜木耳', 150), i('青椒', 100), i('大蒜', 10, 'g', '辅料'), ...seasoning(['食用油', 10], ['生抽', 15, 'ml'], ['盐', 1])],
      ['腐竹提前按包装说明泡发并切段，鲜木耳洗净撕小朵，青椒切块。', '木耳焯熟；热油炒香蒜末，下青椒和腐竹翻炒。', '加入木耳、生抽及少量水，焖至腐竹熟透入味，尝味后少量补盐。'],
      [260, 20, 15, 14, 5, 650], { tastes: ['不辣', '咸鲜'], allergens: ['大豆', '小麦'], cost: 9, substitutions: '准备时间不含腐竹泡发；使用干木耳时也需按包装说明提前处理。' }),
    make(60, '拍黄瓜', '凉菜', '🥒', '拍松的黄瓜拌蒜醋汁，清脆开胃。', 10, 0,
      [i('黄瓜', 400), i('大蒜', 20, 'g', '辅料'), ...seasoning(['生抽', 10, 'ml'], ['米醋', 20, 'ml'], ['香油', 5], ['白糖', 3])],
      ['黄瓜洗净擦干，拍裂后切成适口块。', '蒜切末，与生抽、米醋、香油和糖拌匀。', '将料汁与黄瓜拌匀，现拌现吃，避免放久出水。'],
      [65, 2, 3, 9, 2, 420], { methods: ['凉拌'], tastes: ['不辣', '酸香'], allergens: ['大豆', '小麦', '芝麻'], cost: 4, substitutions: '可按口味加少量辣椒；原配方不含花生，添加时请更新过敏原。' }),
    make(61, '麻婆豆腐', '荤菜', '🌶️', '豆腐与肉末同烧，麻辣鲜香的家常版。', 10, 12,
      [i('嫩豆腐', 400), i('猪肉末', 100), i('大蒜', 15, 'g', '辅料'), i('小葱', 10, 'g', '辅料'), ...seasoning(['食用油', 12], ['豆瓣酱', 20], ['豆豉', 8], ['生抽', 10, 'ml'], ['花椒粉', 2], ['淀粉', 8])],
      ['豆腐切块焯水后沥干，蒜和葱切碎，淀粉加水调匀。', '热油炒熟肉末，加入蒜末、豆瓣酱和豆豉炒香。', '加水煮开，放入豆腐和生抽，小火烧透后分次勾薄芡，撒花椒粉与葱花。'],
      [315, 23, 21, 12, 2, 1250], { methods: ['烧'], tastes: ['香辣', '重口味'], tags: ['下饭', '猪肉末家常版'], allergens: ['大豆', '小麦'], cost: 12, substitutions: '肉末可换成牛肉末或去掉做素版；辣度与咸度按豆瓣酱调整。' }),
    make(62, '干锅花菜', '荤菜', '🥦', '花菜爽脆、五花肉咸香，家常锅炒版。', 10, 12,
      [i('花菜', 400), i('五花肉', 100), i('青椒', 80), i('大蒜', 15, 'g', '辅料'), ...seasoning(['食用油', 8], ['生抽', 15, 'ml'], ['豆瓣酱', 10], ['干辣椒', 3])],
      ['花菜切小朵洗净并沥干，五花肉切薄片，青椒切块。', '锅中煸炒肉片至熟、微微出油，下蒜、辣椒与豆瓣酱炒香。', '加入花菜和青椒翻炒，必要时加少量水焖至花菜熟透，再加生抽收干水分。'],
      [350, 13, 27, 15, 5, 900], { tastes: ['微辣', '咸鲜'], tags: ['下饭', '家常锅炒版'], allergens: ['大豆', '小麦'], cost: 12, substitutions: '本配方用普通炒锅制作；去掉五花肉可改成素炒花菜。' }),
    make(63, '手撕包菜', '素菜', '🥬', '包菜手撕成片，蒜香微辣、爽脆下饭。', 8, 7,
      [i('包菜', 450), i('大蒜', 15, 'g', '辅料'), ...seasoning(['食用油', 12], ['生抽', 10, 'ml'], ['米醋', 10, 'ml'], ['干辣椒', 3], ['盐', 1])],
      ['包菜撕成小片，较粗菜梗另切薄，洗净后充分沥干。', '热油炒香蒜和辣椒，先下菜梗，再下菜叶。', '翻炒至熟，沿锅边淋生抽和醋，按口味少量补盐。'],
      [125, 4, 7, 13, 5, 630], { tastes: ['微辣', '酸香'], tags: ['下饭'], allergens: ['大豆', '小麦'], cost: 5, substitutions: '不吃辣可省略干辣椒；包菜充分沥干再炒更易保持爽脆。' }),
    make(64, '擂椒皮蛋', '凉菜', '🌶️', '青椒先煎香，再与皮蛋、蒜末擂拌。', 10, 8,
      [i('青椒', 250), i('皮蛋', 2, '个'), i('大蒜', 15, 'g', '辅料'), ...seasoning(['食用油', 5], ['生抽', 10, 'ml'], ['米醋', 10, 'ml'], ['香油', 3])],
      ['青椒洗净沥干，皮蛋去壳切块，蒜切末。', '锅中少油将青椒煎至表皮起皱且熟透，放凉后撕条。', '青椒、皮蛋与蒜末放入碗中，加调味料压拌均匀，现拌现吃。'],
      [175, 11, 12, 8, 3, 850], { methods: ['煎', '凉拌'], tastes: ['香辣', '咸鲜'], allergens: ['蛋类', '大豆', '小麦', '芝麻'], cost: 7, substitutions: '使用甜椒可降低辣度；皮蛋可能为鸭蛋制品，请按包装确认。' }),
    make(65, '皮蛋拌豆腐', '凉菜', '🥢', '嫩豆腐搭配皮蛋，蒜醋汁清爽入味。', 10, 0,
      [i('即食嫩豆腐', 350), i('皮蛋', 2, '个'), i('小葱', 10, 'g', '辅料'), i('大蒜', 10, 'g', '辅料'), ...seasoning(['生抽', 10, 'ml'], ['米醋', 10, 'ml'], ['香油', 5])],
      ['选择包装注明可直接食用的嫩豆腐，沥去水分切块；如需加热则按包装说明处理后放凉。', '皮蛋去壳切块摆在豆腐上，蒜和小葱切碎。', '调味料加蒜末拌匀，淋在豆腐和皮蛋上，撒葱花后食用。'],
      [240, 20, 16, 6, 1, 800], { methods: ['凉拌'], tastes: ['不辣', '咸鲜'], allergens: ['蛋类', '大豆', '小麦', '芝麻'], cost: 7, substitutions: '不使用即食豆腐时需另计加热、放凉时间；皮蛋过敏原按包装确认。' }),
    make(66, '凉拌香干', '凉菜', '🥢', '香干切丝，搭配芹菜和胡萝卜的清爽家常版。', 10, 5,
      [i('香干', 250), i('芹菜', 100), i('胡萝卜', 80), i('大蒜', 10, 'g', '辅料'), ...seasoning(['生抽', 10, 'ml'], ['米醋', 15, 'ml'], ['香油', 5])],
      ['香干和胡萝卜切丝，芹菜切段，蒜切末。', '香干、芹菜和胡萝卜分别焯熟，沥干后放凉。', '与蒜末和调味料拌匀，现拌现吃。'],
      [240, 22, 13, 11, 4, 780], { methods: ['凉拌'], tastes: ['不辣', '酸香'], allergens: ['大豆', '小麦', '芝麻'], cost: 8, substitutions: '芹菜可换黄瓜丝；香干本身咸度不同，先尝味再补调料。' }),
    make(67, '家常豆腐', '素菜', '🥢', '老豆腐煎至微黄，再与木耳、青椒同烧的素版。', 12, 15,
      [i('老豆腐', 400), i('青椒', 100), i('鲜木耳', 100), i('胡萝卜', 80), i('大蒜', 10, 'g', '辅料'), ...seasoning(['食用油', 18], ['生抽', 15, 'ml'], ['豆瓣酱', 10], ['淀粉', 5])],
      ['豆腐切厚片擦干，蔬菜切好，鲜木耳焯熟。', '平底锅少油将豆腐煎至两面微黄，盛出备用。', '炒香蒜末和豆瓣酱，放入蔬菜、豆腐、生抽与少量水，烧至熟透后勾薄芡。'],
      [300, 22, 19, 15, 4, 950], { methods: ['煎', '烧'], tastes: ['微辣', '咸鲜'], tags: ['素版', '下饭'], allergens: ['大豆', '小麦'], cost: 10, substitutions: '喜欢肉香可加入肉片并更新配方；不吃辣可省去豆瓣酱。' }),
    make(68, '韩式辣酱海鲜汤', '汤羹', '🍲', '韩式辣酱配虾、蛤蜊、豆腐与蔬菜的家常汤锅。', 15, 15,
      [i('虾', 200), i('蛤蜊', 300), i('嫩豆腐', 200), i('西葫芦', 150), i('洋葱', 100), i('大蒜', 15, 'g', '辅料'), ...seasoning(['韩式辣酱', 30], ['生抽', 10, 'ml'], ['食用油', 5])],
      ['蛤蜊提前吐沙洗净，虾去虾线；豆腐、西葫芦和洋葱切块。', '汤锅少油炒香蒜和洋葱，加入韩式辣酱炒匀，加水煮开。', '加入西葫芦、豆腐、虾和蛤蜊，煮至海鲜完全熟透，加生抽调味。'],
      [320, 34, 11, 22, 3, 1250], { methods: ['煮'], tastes: ['香辣', '咸鲜'], scenes: ['工作日', '聚餐'], tags: ['海鲜豆腐家常版'], tools: ['汤锅'], allergens: ['甲壳类', '虾', '贝类', '大豆', '小麦'], cost: 30, substitutions: '准备时间不含蛤蜊吐沙；辣酱配方因品牌而异，按包装调整过敏原和用量。' }),
    make(69, '鸡蛋烧豆腐', '荤菜', '🍳', '鸡蛋裹着嫩豆腐，咸鲜软嫩又下饭。', 8, 12,
      [i('嫩豆腐', 400), i('鸡蛋', 2, '个'), i('小葱', 15, 'g', '辅料'), ...seasoning(['食用油', 12], ['生抽', 15, 'ml'], ['淀粉', 5], ['盐', 1])],
      ['豆腐切块沥干，鸡蛋打散，小葱切碎；生抽和淀粉加少量水调匀。', '热油下豆腐，倒入蛋液，小火煎至蛋液凝固。', '倒入料汁轻轻推匀，烧至豆腐和鸡蛋熟透，加盐并撒葱花。'],
      [310, 23, 21, 9, 1, 900], { methods: ['煎', '烧'], tastes: ['不辣', '咸鲜'], tags: ['下饭'], allergens: ['鸡蛋', '大豆', '小麦'], cost: 7, substitutions: '想要豆腐更完整可换老豆腐；嫩豆腐下锅后减少大力翻动。' }),
    make(70, '青椒土豆片炒肉', '荤菜', '🥔', '肉片咸香、土豆软糯，配青椒炒成一盘。', 12, 12,
      [i('猪肉', 200), i('土豆', 300), i('青椒', 150), i('大蒜', 15, 'g', '辅料'), ...seasoning(['食用油', 15], ['生抽', 15, 'ml'], ['料酒', 10, 'ml'], ['淀粉', 5], ['盐', 1])],
      ['猪肉切片，用料酒与淀粉抓匀；土豆切薄片冲洗沥干，青椒切块。', '热油炒熟肉片后盛出，锅中下土豆片煎炒，加少量水焖熟。', '加入青椒和肉片，淋生抽翻炒至全部熟透，按口味调盐。'],
      [400, 24, 23, 28, 4, 750], { tastes: ['微辣', '咸鲜'], tags: ['下饭'], allergens: ['大豆', '小麦'], cost: 15, substitutions: '使用甜椒可降低辣度；土豆片厚薄不同，焖煮时间相应调整。' }),
    make(71, '红烧凤爪', '荤菜', '🍗', '凤爪慢烧至软糯，裹上浓郁酱汁。', 15, 55,
      [i('鸡爪', 500), i('生姜', 15, 'g', '辅料'), i('小葱', 15, 'g', '辅料'), ...seasoning(['生抽', 25, 'ml'], ['老抽', 8, 'ml'], ['料酒', 20, 'ml'], ['冰糖', 15], ['八角', 2], ['食用油', 5])],
      ['鸡爪清理干净、剪去指甲，焯水后洗净沥干。', '锅中少油炒香姜葱，加入鸡爪和其余调味料，翻炒上色。', '加入热水，小火烧至鸡爪熟透软糯，最后收汁，食用时留意小骨。'],
      [500, 40, 31, 15, 0, 1150], { methods: ['红烧'], tastes: ['不辣', '甜咸'], scenes: ['周末', '聚餐'], difficulty: '适中', allergens: ['大豆', '小麦'], cost: 22, substitutions: '压力锅版本按设备说明调整时间；喜欢辣味可另加干辣椒。' }),
    make(72, '爆炒猪肝', '荤菜', '🥢', '猪肝薄切，配青椒与洋葱炒香，炒至完全熟透。', 15, 10,
      [i('猪肝', 300), i('青椒', 100), i('洋葱', 100), i('生姜', 15, 'g', '辅料'), i('大蒜', 10, 'g', '辅料'), ...seasoning(['食用油', 15], ['生抽', 15, 'ml'], ['料酒', 15, 'ml'], ['淀粉', 8], ['盐', 1])],
      ['猪肝清洗后切薄片、沥干，用料酒和淀粉拌匀；青椒与洋葱切块。', '热油炒香姜蒜，加入猪肝摊开翻炒，生熟食材和工具分开放置。', '加入洋葱、青椒、生抽和盐继续翻炒，确认猪肝完全熟透后出锅。'],
      [300, 33, 13, 15, 2, 800], { tastes: ['微辣', '咸鲜'], tags: ['下饭'], allergens: ['大豆', '小麦'], cost: 12, substitutions: '使用甜椒可做不辣版；以实际熟度为准，不为追求嫩滑而缩短到未熟。' }),
    make(73, '猪肝菠菜汤', '汤羹', '🥣', '猪肝与焯过水的菠菜同煮，清鲜家常配汤。', 15, 12,
      [i('猪肝', 250), i('菠菜', 250), i('生姜', 15, 'g', '辅料'), ...seasoning(['料酒', 10, 'ml'], ['淀粉', 5], ['食用油', 5], ['盐', 2])],
      ['猪肝清洗切薄片，沥干后拌料酒和淀粉；菠菜洗净切段。', '菠菜先焯熟沥干，汤锅加水与姜丝煮开。', '分散下入猪肝煮至完全熟透，再加入菠菜煮开，以盐和少量油调味。'],
      [220, 28, 8, 10, 3, 620], { methods: ['煮'], tastes: ['不辣', '清淡'], tools: ['汤锅'], cost: 10, substitutions: '可用小白菜替换菠菜；猪肝需充分熟制后再食用。' }),
    make(74, '肉汁萝卜', '荤菜', '🥣', '白萝卜慢焖吸饱肉汁，软糯咸鲜，配方含动物性汤汁。', 10, 30,
      [i('白萝卜', 500), i('肉汤', 200, 'ml', '辅料'), i('生姜', 10, 'g', '辅料'), i('小葱', 10, 'g', '辅料'), ...seasoning(['食用油', 5], ['生抽', 10, 'ml'], ['白糖', 3])],
      ['白萝卜去皮切滚刀块，姜切片，小葱切碎。', '少油炒香姜片，放萝卜翻炒，加入肉汤、生抽和糖。', '加适量水小火焖至萝卜熟软入味，收浓汤汁并撒葱花，先尝味再决定是否补盐。'],
      [120, 4, 6, 15, 3, 700], { methods: ['焖'], tastes: ['不辣', '咸鲜'], tags: ['肉汤焖制', '下饭'], allergens: ['大豆', '小麦'], cost: 5, substitutions: '可用已有炖肉汤汁，含动物性汤汁；如需全素，可换蔬菜高汤并修订营养估算。' }),
    make(75, '清炖牛肋条', '荤菜', '🥩', '牛肋条配姜葱慢炖，汤清、肉软的家常做法。', 15, 120,
      [i('牛肋条', 500), i('生姜', 20, 'g', '辅料'), i('大葱', 50, 'g', '辅料'), ...seasoning(['料酒', 20, 'ml'], ['盐', 3], ['白胡椒', 1])],
      ['牛肋条切块，冷水下锅焯水，洗净浮沫。', '炖锅放牛肉、姜葱与料酒，加入足量热水煮开后转小火。', '慢炖至牛肉完全熟透、软熟易咬，按肉块大小调整时长，最后加盐和白胡椒调味。'],
      [610, 42, 48, 3, 0, 750], { methods: ['炖'], tastes: ['不辣', '清淡'], scenes: ['周末', '聚餐'], tags: ['暖身'], tools: ['炖锅'], cost: 48, substitutions: '可加入白萝卜，待牛肉接近软熟时下锅；压力锅版本按设备说明调整时间。' }),
    make(76, '蒜苔炒鱿鱼', '荤菜', '🦑', '蒜苔清香爽脆，搭配鲜鱿鱼的家常小炒。', 15, 8,
      [i('鲜鱿鱼', 350), i('蒜苔', 250), i('大蒜', 10, 'g', '辅料'), i('生姜', 10, 'g', '辅料'), i('小米椒', 10, 'g', '辅料'), ...seasoning(['食用油', 15], ['生抽', 15, 'ml'], ['料酒', 15, 'ml'], ['盐', 1])],
      ['鲜鱿鱼清理干净后切条，蒜苔去老根切段，姜蒜和小米椒切好。', '鱿鱼入沸水焯至卷起后捞出沥干；热油炒香姜蒜和小米椒。', '加入蒜苔翻炒，必要时加少量水焖熟，再放鱿鱼、生抽和料酒，炒至鱿鱼完全熟透，按口味调盐。'],
      [285, 31, 12, 14, 3, 850], { tastes: ['微辣', '咸鲜'], tags: ['下饭'], allergens: ['软体动物', '鱿鱼', '大豆', '小麦'], cost: 28, substitutions: '可去掉小米椒做不辣版；使用冷冻鱿鱼时，按包装说明充分解冻、处理后再烹饪。' }),
    make(77, '蒜苔炒肉', '荤菜', '🥢', '蒜苔炒出清香，肉丝咸鲜入味，配米饭很合适。', 10, 10,
      [i('猪肉', 250), i('蒜苔', 250), i('大蒜', 10, 'g', '辅料'), i('生姜', 10, 'g', '辅料'), ...seasoning(['食用油', 12], ['生抽', 15, 'ml'], ['料酒', 10, 'ml'], ['淀粉', 8], ['盐', 1])],
      ['猪肉切丝，用料酒和淀粉抓匀；蒜苔去老根切段，姜蒜切好。', '热油炒熟肉丝后盛出，锅中炒香姜蒜，下蒜苔翻炒。', '加少量水焖至蒜苔熟透，倒回肉丝，加生抽翻匀，按口味补盐。'],
      [345, 28, 20, 14, 3, 780], { tastes: ['不辣', '咸鲜'], tags: ['下饭', '蒜苔肉丝'], allergens: ['大豆', '小麦'], cost: 16, substitutions: '可用肉片替代肉丝；喜欢辣味可另加辣椒，并相应调整标签。' }),
    make(78, '凉拌藕丝', '凉菜', '🪷', '莲藕切丝焯熟，拌蒜醋汁，清脆开胃。', 12, 5,
      [i('莲藕', 400), i('大蒜', 15, 'g', '辅料'), i('小葱', 10, 'g', '辅料'), ...seasoning(['米醋', 20, 'ml'], ['生抽', 10, 'ml'], ['香油', 5], ['白糖', 5])],
      ['莲藕去皮切细丝，用清水冲洗后沥干，蒜和小葱切碎。', '藕丝入沸水焯至熟，捞出沥干并放凉。', '将蒜末、醋、生抽、香油和糖调匀，与藕丝拌匀，撒葱花后食用。'],
      [185, 4, 4, 33, 5, 430], { methods: ['凉拌'], tastes: ['不辣', '酸香'], allergens: ['大豆', '小麦', '芝麻'], cost: 8, substitutions: '可按口味加辣椒；放凉所需时间另计，建议现拌现吃。' }),
    make(79, '海带排骨汤', '汤羹', '🥣', '排骨与海带慢炖，汤鲜肉软的家常配汤。', 15, 60,
      [i('排骨', 400), i('泡发海带', 250), i('生姜', 15, 'g', '辅料'), ...seasoning(['料酒', 15, 'ml'], ['盐', 3])],
      ['排骨切段焯水后洗净，泡发海带洗净切块，姜切片。', '汤锅放排骨、姜和料酒，加入水煮开后转小火炖约 40 分钟。', '加入海带继续炖至排骨熟透软熟、海带口感合适，最后加盐调味。'],
      [430, 28, 30, 12, 4, 950], { methods: ['炖'], tastes: ['不辣', '咸鲜'], scenes: ['周末', '聚餐'], tags: ['暖身'], tools: ['汤锅'], cost: 26, substitutions: '用量为泡发后的海带；干海带需按包装说明提前泡发，准备时间另计。' }),
    make(80, '豆芽汤', '汤羹', '🥣', '黄豆芽煮成清鲜热汤，简单几样调味就好喝。', 5, 12,
      [i('黄豆芽', 300), i('生姜', 10, 'g', '辅料'), i('小葱', 10, 'g', '辅料'), ...seasoning(['食用油', 5], ['盐', 2])],
      ['黄豆芽择洗干净，姜切丝，小葱切碎。', '汤锅少油炒香姜丝，加入豆芽翻炒后加水煮开。', '继续煮至豆芽充分熟透，加盐调味，撒上葱花。'],
      [100, 7, 5, 8, 3, 450], { methods: ['煮'], tastes: ['不辣', '清淡'], tags: ['黄豆芽家常版'], tools: ['汤锅'], allergens: ['大豆'], cost: 3, substitutions: '可换成绿豆芽，替换后按实际食材修订营养和过敏原信息。' }),
    make(81, '芦笋炒虾仁', '荤菜', '🦐', '芦笋清香脆嫩，配鲜虾仁快炒，清爽咸鲜。', 12, 8,
      [i('芦笋', 300), i('虾仁', 250), i('大蒜', 10, 'g', '辅料'), ...seasoning(['食用油', 12], ['料酒', 10, 'ml'], ['淀粉', 5], ['盐', 2])],
      ['芦笋去老根切段，虾仁清理后沥干，用料酒和淀粉拌匀。', '芦笋焯至接近熟，热油炒香蒜末，下虾仁翻炒。', '加入芦笋与盐，继续翻炒至虾仁完全熟透后出锅。'],
      [225, 30, 8, 10, 4, 650], { tastes: ['不辣', '清淡'], allergens: ['甲壳类', '虾'], cost: 28, substitutions: '可换成鲜虾去壳制作；冷冻虾仁需充分解冻并沥干。' }),
    make(82, '柠檬凤爪', '凉菜', '🍋', '鸡爪先煮熟放凉，再拌柠檬与蒜醋汁，酸香微辣。', 25, 25,
      [i('鸡爪', 500), i('柠檬', 1, '个'), i('洋葱', 80, 'g', '辅料'), i('大蒜', 25, 'g', '辅料'), i('生姜', 15, 'g', '辅料'), i('小米椒', 15, 'g', '辅料'), i('香菜', 15, 'g', '辅料'), ...seasoning(['生抽', 25, 'ml'], ['米醋', 30, 'ml'], ['白糖', 10], ['料酒', 15, 'ml'], ['香油', 5])],
      ['鸡爪清理干净、剪去指甲并切成适口块；姜切片，柠檬洗净切薄片去籽。', '鸡爪加姜和料酒煮至完全熟透，捞出沥干后放凉，生熟工具分开使用。', '洋葱切丝，蒜、小米椒和香菜切碎，与生抽、醋、糖和香油拌匀。', '将熟鸡爪、柠檬片与料汁拌匀后食用；如需更入味，可加盖冷藏腌制。'],
      [535, 40, 33, 20, 1, 1200], { methods: ['煮', '凉拌'], tastes: ['微辣', '酸香'], scenes: ['周末', '聚餐'], tags: ['需提前放凉'], tools: ['汤锅'], difficulty: '适中', allergens: ['大豆', '小麦', '芝麻'], cost: 26, substitutions: '标注时间不含放凉和可选冷藏腌制时间；不吃香菜或辣椒可去掉，食用时留意小骨。' }),
    make(83, '肉末蒸蛋', '荤菜', '🍳', '细嫩蛋羹配熟肉末，咸鲜软嫩的家常做法。', 10, 20,
      [i('鸡蛋', 3, '个'), i('猪肉末', 120), i('温水', 200, 'ml', '辅料'), i('小葱', 10, 'g', '辅料'), ...seasoning(['食用油', 5], ['生抽', 10, 'ml'], ['盐', 1])],
      ['鸡蛋打散，加入温水和盐拌匀，撇去表面泡沫后倒入蒸碗。', '加盖或覆上适合蒸制的盖子，沸水上锅蒸至蛋液完全凝固、熟透。', '另锅少油炒熟猪肉末，加生抽和少量水烧匀，铺在蛋羹上回蒸热透，最后撒葱花。'],
      [285, 24, 20, 3, 0, 700], { methods: ['蒸', '炒'], tastes: ['不辣', '咸鲜'], tools: ['蒸锅', '炒锅'], allergens: ['鸡蛋', '大豆', '小麦'], cost: 8, substitutions: '蒸制时间随碗的深浅和蛋液厚度调整，以蛋液熟透为准；肉末先炒熟再加到蛋羹上。' }),
    make(84, '红烧鲫鱼', '荤菜', '🐟', '鲫鱼煎香后烧入酱汁，咸鲜下饭。', 15, 20,
      [i('鲫鱼', 500), i('生姜', 15, 'g', '辅料'), i('大蒜', 10, 'g', '辅料'), i('小葱', 15, 'g', '辅料'), ...seasoning(['食用油', 15], ['生抽', 20, 'ml'], ['老抽', 3, 'ml'], ['料酒', 15, 'ml'], ['白糖', 5], ['米醋', 10, 'ml'])],
      ['鲫鱼清理干净、擦干水分，姜蒜切片，小葱切段。', '热油将鱼煎至两面定形，加入姜蒜、料酒、生抽、老抽、糖和醋。', '加适量热水烧至鱼肉完全熟透，撒葱并适当收汁，食用时留意细刺。'],
      [300, 32, 16, 8, 0, 900], { methods: ['红烧'], tastes: ['不辣', '咸鲜'], tags: ['下饭'], allergens: ['鱼类', '大豆', '小麦'], cost: 18, substitutions: '可按口味加辣椒；酱汁浓度和咸度可通过用水、酱油量调整。' }),
    make(85, '秋葵炒蛋', '荤菜', '🍳', '秋葵切段搭配蓬松鸡蛋，清香软嫩。', 8, 8,
      [i('秋葵', 250), i('鸡蛋', 3, '个'), i('大蒜', 10, 'g', '辅料'), ...seasoning(['食用油', 12], ['盐', 2])],
      ['秋葵洗净，沸水中焯熟后去蒂切段；鸡蛋加少量盐打散。', '热油将鸡蛋炒至熟后盛出，锅中炒香蒜末。', '加入秋葵翻炒，倒回鸡蛋与余盐，翻拌至受热均匀后出锅。'],
      [255, 14, 18, 10, 4, 580], { tastes: ['不辣', '清淡'], allergens: ['鸡蛋'], cost: 8, substitutions: '秋葵的黏滑口感可按喜好保留；不喜欢蒜味可省略大蒜。' }),
    make(86, '白灼秋葵', '素菜', '🥬', '秋葵白灼至熟，淋少量蒜香酱汁，简单清爽。', 5, 7,
      [i('秋葵', 350), i('大蒜', 15, 'g', '辅料'), ...seasoning(['生抽', 15, 'ml'], ['食用油', 5])],
      ['秋葵洗净，蒜切末，锅中烧开足量水。', '整根秋葵下锅煮至熟透，捞出沥干，再去蒂摆盘。', '少油炒香蒜末，加生抽和少量水煮匀，淋在秋葵上。'],
      [90, 4, 3, 13, 5, 600], { methods: ['白灼'], tastes: ['不辣', '清淡'], tools: ['汤锅', '炒锅'], allergens: ['大豆', '小麦'], cost: 7, substitutions: '也可用盐和少量醋替代生抽；更换调料后按实际配方调整过敏原及营养估算。' }),
    make(87, '杏鲍菇炒肉丝', '荤菜', '🍄', '杏鲍菇鲜香，搭配肉丝与青椒，咸鲜下饭。', 12, 10,
      [i('杏鲍菇', 300), i('猪肉', 200), i('青椒', 80), i('大蒜', 10, 'g', '辅料'), i('生姜', 10, 'g', '辅料'), ...seasoning(['食用油', 12], ['生抽', 15, 'ml'], ['料酒', 10, 'ml'], ['淀粉', 8], ['盐', 1])],
      ['杏鲍菇、青椒切丝，猪肉切丝后拌料酒与淀粉，姜蒜切好。', '热油炒熟肉丝后盛出，锅中炒香姜蒜，加入杏鲍菇翻炒至熟。', '加入青椒和肉丝，淋生抽翻炒至全部熟透，按口味少量补盐。'],
      [320, 26, 19, 15, 4, 780], { tastes: ['微辣', '咸鲜'], tags: ['下饭', '杏鲍菇肉丝'], allergens: ['大豆', '小麦'], cost: 15, substitutions: '可选甜椒做不辣版；杏鲍菇也可用手撕成细条，按大小调整炒制时间。' }),
    make(88, '炒花蛤', '荤菜', '🐚', '花蛤配姜蒜快炒，汤汁鲜香的家常做法。', 10, 10,
      [i('花蛤', 600), i('生姜', 15, 'g', '辅料'), i('大蒜', 15, 'g', '辅料'), i('小葱', 15, 'g', '辅料'), i('小米椒', 10, 'g', '辅料'), ...seasoning(['食用油', 10], ['生抽', 10, 'ml'], ['料酒', 15, 'ml'], ['白糖', 2])],
      ['花蛤提前吐沙后刷洗干净，姜蒜切片，小葱和小米椒切段。', '热油炒香姜蒜和小米椒，下花蛤翻炒，烹入料酒并加入少量水。', '加盖焖至花蛤开口且蛤肉完全熟透，加入生抽、糖与葱段翻匀。'],
      [200, 20, 8, 10, 0, 750], { tastes: ['微辣', '咸鲜'], tags: ['家常小海鲜'], allergens: ['贝类', '大豆', '小麦'], cost: 18, substitutions: '准备时间不含吐沙；不吃辣可去掉小米椒，调味前先尝汤汁咸度。' }),
    make(89, '菠菜豆腐汤', '汤羹', '🥣', '菠菜与嫩豆腐同煮，清鲜软嫩的快手配汤。', 8, 8,
      [i('菠菜', 250), i('嫩豆腐', 300), i('生姜', 5, 'g', '辅料'), ...seasoning(['食用油', 5], ['盐', 2])],
      ['菠菜洗净切段，嫩豆腐切块，姜切丝。', '菠菜先焯熟沥干；汤锅加水与姜丝煮开，加入豆腐煮透。', '放入菠菜再次煮开，加入盐和少量油调味，轻推均匀后出锅。'],
      [155, 14, 8, 8, 4, 450], { methods: ['煮'], tastes: ['不辣', '清淡'], tools: ['汤锅'], allergens: ['大豆'], cost: 5, substitutions: '可用老豆腐替换嫩豆腐；喜欢蛋花可另加鸡蛋并补充过敏原。' }),
    make(90, '香煎带鱼', '荤菜', '🐟', '带鱼薄裹淀粉，煎至表面金黄、鱼肉熟透。', 10, 15,
      [i('带鱼', 500), i('生姜', 10, 'g', '辅料'), ...seasoning(['食用油', 20], ['料酒', 15, 'ml'], ['淀粉', 15], ['盐', 2])],
      ['带鱼清理干净切段，用姜、料酒和盐拌匀，沥去多余水分。', '鱼段擦干表面后薄裹淀粉，平底锅加油烧热。', '放入鱼段煎至一面定形再翻面，煎至两面金黄、内部完全熟透，食用时留意鱼刺。'],
      [380, 34, 23, 8, 0, 650], { methods: ['煎'], tastes: ['不辣', '咸鲜'], tools: ['平底锅'], allergens: ['鱼类'], cost: 25, substitutions: '淀粉可少放或省略；如改用面粉，需补充小麦过敏原，煎制时长随鱼段厚度调整。' }),
    make(91, '豆角炒肉', '荤菜', '🫛', '四季豆先煮熟，再与肉丝翻炒，咸鲜下饭。', 12, 15,
      [i('豆角', 300), i('猪肉', 200), i('大蒜', 15, 'g', '辅料'), i('生姜', 10, 'g', '辅料'), ...seasoning(['食用油', 12], ['生抽', 15, 'ml'], ['料酒', 10, 'ml'], ['淀粉', 5], ['盐', 1])],
      ['本配方使用四季豆，择去老筋后切段；猪肉切丝，拌料酒与淀粉，姜蒜切好。', '豆角入沸水煮至充分熟透后沥干；热油炒熟肉丝后盛出。', '锅中炒香姜蒜，加入熟豆角与肉丝，淋生抽翻炒入味，按口味补盐后出锅。'],
      [325, 25, 18, 15, 5, 750], { tastes: ['不辣', '咸鲜'], tags: ['四季豆家常版', '下饭'], allergens: ['大豆', '小麦'], cost: 14, substitutions: '豆角需充分熟制；更换为豇豆等品种时，按实际食材调整处理方法与烹饪时间。' }),
    make(92, '梅干菜鸡爪', '荤菜', '🍗', '梅干菜吸足鲜香汤汁，鸡爪焖至软糯入味。', 20, 55,
      [i('鸡爪', 500), i('梅干菜', 40), i('生姜', 15, 'g', '辅料'), i('大蒜', 15, 'g', '辅料'), i('小葱', 10, 'g', '辅料'), ...seasoning(['食用油', 8], ['生抽', 15, 'ml'], ['老抽', 5, 'ml'], ['料酒', 15, 'ml'], ['冰糖', 8])],
      ['梅干菜提前泡发，反复淘洗去沙后挤干；鸡爪清理干净、剪去指甲，姜蒜切片。', '鸡爪冷水下锅，加部分姜片和料酒焯水，捞出冲净浮沫。', '锅中少油炒香姜蒜，加入梅干菜炒香，再放鸡爪、生抽、老抽和冰糖。', '加热水基本没过食材，煮开后转小火焖至鸡爪完全熟透、软糯，按实际大小调整时间；最后适当收汁，撒葱花。'],
      [460, 36, 29, 13, 2, 1000], { methods: ['焖'], tastes: ['不辣', '咸鲜'], scenes: ['周末', '聚餐'], tags: ['梅干菜烧鸡爪', '凤爪', '下饭'], allergens: ['大豆', '小麦'], cost: 25, substitutions: '梅干菜用量为泡发前干重，泡发时间另计；梅干菜和酱油已有咸味，收汁后按需调味，食用鸡爪时留意小骨。' }),
    make(93, '炒嫩南瓜丝', '素菜', '🎃', '嫩南瓜切细丝快炒，口感清脆，带自然清甜。', 8, 6,
      [i('嫩南瓜', 400), i('大蒜', 10, 'g', '辅料'), ...seasoning(['食用油', 10], ['盐', 2])],
      ['嫩南瓜洗净，去蒂，按瓜皮和瓜籽的老嫩程度去皮去瓤，再切成细丝；大蒜切末。', '热锅下油，炒香蒜末后加入南瓜丝，大火翻炒。', '炒至南瓜丝熟透且仍保留合适口感，加盐翻匀；锅中偏干时可补少量水，再炒匀出锅。'],
      [95, 2, 6, 9, 2, 410], { tastes: ['不辣', '清淡'], tags: ['清炒嫩南瓜', '南瓜丝', '家常快手'], cost: 5, substitutions: '选用适合炒食的嫩南瓜；老南瓜口感和出水量不同，替换后需调整切丝粗细、炒制时间及营养估算。' })
  ];
});
