// 預設旅遊行李確認清單資料（完整對應表格內容）
window.DEFAULT_TRIP_DATA = {
  title: 'Trip Checklist',
  subtitle: '行前必備、護理備品、3C、穿著與不同旅遊風格補充清單',
  categories: [
    {
      id: 'cat-essentials',
      name: '重要物品、必帶',
      bannerBefore: '',
      items: [
        {
          id: 'item-1',
          name: '護照',
          note: '需大於6個月效期，護照過期也可以先買機票，拿到護照再更新號碼',
          checked: false
        },
        {
          id: 'item-2',
          name: '簽證 / 轉機文件',
          note: '如果要轉機，留意當地的轉機資訊',
          checked: false
        },
        {
          id: 'item-3',
          name: '錢包',
          note: '越好收納越好',
          checked: false
        },
        {
          id: 'item-4',
          name: '當地貨幣',
          note: '看當地對信用卡的支援，建議每天每人1000~1500台幣',
          checked: false
        },
        {
          id: 'item-5',
          name: '信用卡',
          note: '建議在台灣先結清款項，讓額度充裕，並確認是否支援當地實體消費',
          checked: false
        },
        {
          id: 'item-6',
          name: '駕照正本＋國際駕照 / 駕照譯本',
          note: '日本為駕照譯本',
          checked: false
        },
        {
          id: 'item-7',
          name: '慢性藥',
          note: '',
          checked: false
        },
        {
          id: 'item-8',
          name: '急性藥',
          note: '',
          checked: false
        },
        {
          id: 'item-9',
          name: '行李箱',
          note: '3~4天：20吋，4~7天：24~26吋，7~14天：26吋，14天以上：28吋',
          checked: false
        },
        {
          id: 'item-10',
          name: '智慧型手機＋充電器',
          note: '',
          checked: false
        },
        {
          id: 'item-11',
          name: '旅平險 / 旅遊不便險',
          note: '',
          checked: false
        }
      ]
    },
    {
      id: 'cat-toiletries',
      name: '護理、備品',
      bannerBefore: '簡單的日本旅遊，只要帶以上內容＋衣物就夠了',
      items: [
        {
          id: 'item-12',
          name: '牙刷、牙膏 (旅行組)',
          note: '請帶輕便旅行組；100cc以下：隨身行李 / 100cc以上：託運行李',
          checked: false
        },
        {
          id: 'item-13',
          name: '洗髮精、護髮乳 (旅行組)',
          note: '請帶輕便旅行組；100cc以下：隨身行李 / 100cc以上：託運行李',
          checked: false
        },
        {
          id: 'item-14',
          name: '沐浴乳、洗面乳 (旅行組)',
          note: '請帶輕便旅行組；100cc以下：隨身行李 / 100cc以上：託運行李',
          checked: false
        },
        {
          id: 'item-15',
          name: '化妝品、保養品 (旅行組)',
          note: '請帶輕便旅行組；100cc以下：隨身行李 / 100cc以上：託運行李',
          checked: false
        },
        {
          id: 'item-16',
          name: '指甲剪',
          note: '無刀片可上隨身，其他一律托運',
          checked: false
        },
        {
          id: 'item-17',
          name: '防曬乳',
          note: '樂敦SKIN AQUA',
          checked: false
        },
        {
          id: 'item-18',
          name: '乾洗手 / 消毒濕紙巾',
          note: '',
          checked: false
        },
        {
          id: 'item-19',
          name: '頭痛藥、腸胃藥、過敏藥',
          note: '建議到藥局諮詢藥師',
          checked: false
        },
        {
          id: 'item-20',
          name: '眼藥水',
          note: '如果要玩潑水節，建議攜帶，可諮詢藥師',
          checked: false
        },
        {
          id: 'item-21',
          name: '隱形眼鏡、人工淚液',
          note: '樂敦人工淚液',
          checked: false
        },
        {
          id: 'item-22',
          name: '口內膏',
          note: '長途推薦，時差影響免疫力容易嘴破',
          checked: false
        },
        {
          id: 'item-23',
          name: '暈車藥',
          note: '成分選擇：短車程dimenhydrinate(4~6小時)，長車程meclizine(8~12小時)',
          checked: false
        },
        {
          id: 'item-24',
          name: '衛生棉',
          note: '',
          checked: false
        },
        {
          id: 'item-25',
          name: '其他化妝品',
          note: '',
          checked: false
        }
      ]
    },
    {
      id: 'cat-3c',
      name: '3C',
      bannerBefore: '',
      items: [
        {
          id: 'item-26',
          name: '手機掛繩',
          note: '歐洲建議攜帶',
          checked: false
        },
        {
          id: 'item-27',
          name: '行動電源',
          note: '隨身，準備夾鏈袋收納',
          checked: false
        },
        {
          id: 'item-28',
          name: '轉接頭',
          note: '確認當地電壓與充電頭電壓',
          checked: false
        },
        {
          id: 'item-29',
          name: '耳機',
          note: '建議耳塞式藍牙耳機，不要在機場、大車站使用',
          checked: false
        },
        {
          id: 'item-30',
          name: '漫遊服務/eSIM/實體SIM卡',
          note: '正常旅行使用，一天1gb，除非你整天滑影片',
          checked: false
        },
        {
          id: 'item-31',
          name: 'AirTag',
          note: '',
          checked: false
        }
      ]
    },
    {
      id: 'cat-clothing',
      name: '穿著',
      bannerBefore: '',
      items: [
        {
          id: 'item-32',
          name: '衣物',
          note: '確認這次旅行預計的最高溫和最低溫再來打包',
          checked: false
        },
        {
          id: 'item-33',
          name: '鞋子',
          note: '至多3雙，建議完全不同取向，一雙好走，一雙好看，一雙耐髒',
          checked: false
        },
        {
          id: 'item-34',
          name: '襯衫＋長褲＋休閒鞋',
          note: '確認餐廳有沒有服裝規定',
          checked: false
        }
      ]
    },
    {
      id: 'cat-info',
      name: '需要確認的資訊',
      bannerBefore: '如果旅伴全程只想躺分，推薦準備這區',
      items: [
        {
          id: 'item-35',
          name: '機票日期',
          note: '確切的去回日期',
          checked: false
        },
        {
          id: 'item-36',
          name: '住宿「區域」',
          note: '避免迷路，讓對方知道住哪區 / 哪站',
          checked: false
        },
        {
          id: 'item-37',
          name: '住宿名稱與日期',
          note: '他迷路就叫計程車',
          checked: false
        },
        {
          id: 'item-38',
          name: '緊急聯絡人',
          note: '填1同行者+1台灣家人',
          checked: false
        },
        {
          id: 'item-39',
          name: '保險與保險日期',
          note: '從出發搭機日期涵蓋到回國落地日期',
          checked: false
        }
      ]
    },
    {
      id: 'cat-city',
      name: '都市旅行',
      bannerBefore: '針對不同風格的旅行，可以補充的行李清單',
      items: [
        {
          id: 'item-40',
          name: '行動支付、高回饋信用卡',
          note: '採購時的回饋會很可觀',
          checked: false
        },
        {
          id: 'item-41',
          name: '可折疊行李袋',
          note: '最後可以裝戰利品，百元商店會賣',
          checked: false
        },
        {
          id: 'item-42',
          name: '好走的鞋子',
          note: '推薦ASICS Cumulus',
          checked: false
        }
      ]
    },
    {
      id: 'cat-island',
      name: '海島旅行',
      bannerBefore: '',
      items: [
        {
          id: 'item-43',
          name: '防曬乳',
          note: '樂敦SKIN AQUA',
          checked: false
        },
        {
          id: 'item-44',
          name: '浮潛鏡',
          note: '唐吉訶德、迪卡儂皆有賣',
          checked: false
        },
        {
          id: 'item-45',
          name: '膠鞋',
          note: '可以行走沙灘、礁石、海邊秘境',
          checked: false
        },
        {
          id: 'item-46',
          name: '水母衣(rush guard)',
          note: '泳裝店、迪卡儂購買',
          checked: false
        },
        {
          id: 'item-47',
          name: '帽子',
          note: '',
          checked: false
        },
        {
          id: 'item-48',
          name: '防水手機套',
          note: '',
          checked: false
        },
        {
          id: 'item-49',
          name: '蘆薈精華或藥膏',
          note: '曬傷可用',
          checked: false
        },
        {
          id: 'item-50',
          name: '手機腳架',
          note: '海島會有漂亮的星空，可考慮架腳架拍照',
          checked: false
        },
        {
          id: 'item-51',
          name: '塑膠袋',
          note: '裝玩水後的衣物，可用飯店洗衣袋(laundry bag)',
          checked: false
        },
        {
          id: 'item-52',
          name: '太陽眼鏡',
          note: '',
          checked: false
        }
      ]
    },
    {
      id: 'cat-hiking',
      name: '山地健行 (簡易的一日來回)',
      bannerBefore: '',
      items: [
        {
          id: 'item-53',
          name: '登山杖',
          note: '有些一日行程可以租',
          checked: false
        },
        {
          id: 'item-54',
          name: '登山鞋',
          note: '如果很少穿，買迪卡儂就好',
          checked: false
        },
        {
          id: 'item-55',
          name: '防水背包',
          note: '如果很少穿，買迪卡儂就好',
          checked: false
        },
        {
          id: 'item-56',
          name: '防水防風外套',
          note: '如果很少穿，買迪卡儂就好',
          checked: false
        },
        {
          id: 'item-57',
          name: '排汗衣',
          note: 'Uniqlo airism',
          checked: false
        },
        {
          id: 'item-58',
          name: '輕羽絨',
          note: '',
          checked: false
        },
        {
          id: 'item-59',
          name: '哨子',
          note: '',
          checked: false
        },
        {
          id: 'item-60',
          name: '防蚊液',
          note: '敵避成分可以(DEET)，不要帶環境殺蟲劑，例如金鳥',
          checked: false
        },
        {
          id: 'item-61',
          name: '吸濕排汗衣褲',
          note: '迪卡儂即可',
          checked: false
        },
        {
          id: 'item-62',
          name: '一般長袖上衣',
          note: '任意上衣，不用太厚，滑雪很熱',
          checked: false
        }
      ]
    }
  ]
};
