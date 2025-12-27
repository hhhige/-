// pages/index/index.js
const defaultData = require("../../utils/data.js");

Page({
  data: {
    notes: []
  },
  
  onLoad() {
    // 初始化存储数据
    this.loadDiariesFromStorage();
  },
  
  onShow() {
    // 每次页面显示时重新加载，确保显示最新数据
    this.loadDiariesFromStorage();
  },
  
  // 从本地存储加载日记，合并默认数据
  loadDiariesFromStorage() {
    try {
      // 从本地存储获取日记
      const storedDiaries = wx.getStorageSync('diaries') || [];
      
      // 获取默认数据
      const defaultDiaries = defaultData.notes || [];
      
      console.log('存储的日记数量:', storedDiaries.length);
      console.log('默认日记数量:', defaultDiaries.length);
      
      // // 存储数据在前，默认数据去重后添加
      // let allDiaries = [...defaultDiaries];
      // // 添加默认数据（避免ID重复）
      // defaultDiaries.forEach(defaultDiary => {
      //   // 检查是否已存在（根据ID判断）
      //   const exists = allDiaries.some(storedDiary => 
      //     storedDiary.id === defaultDiary.id
      //   );
      //   if (!exists) {
      //     allDiaries.push(defaultDiary);
      //   }
      // });
      let allDiaries = [...defaultDiaries];
      storedDiaries.forEach(storedDiary => {
        const exists = allDiaries.some(diary => 
          diary.id === storedDiary.id
        );
        if (!exists) {
          allDiaries.push(storedDiary);
        }
      });

      // 确保每条日记都有封面图（避免图片404错误）
      allDiaries = allDiaries.map(diary => {
        if (!diary.coverImage) {
          // 设置默认封面图
          diary.coverImage = '/assets/tabbar/notes.png';
        }
        return diary;
      });
      
      console.log('合并后的日记总数:', allDiaries.length);
      this.setData({
        notes: allDiaries
      });
      
    } catch (error) {
      console.error('加载日记失败:', error);
      
      // 出错时使用默认数据
      this.setData({
        notes: defaultData.notes || []
      });
    }
  },
  
  // 刷新数据
  onPullDownRefresh() {
    console.log('下拉刷新');
    this.loadDiariesFromStorage();
    
    // 停止下拉刷新动画
    wx.stopPullDownRefresh();
    
    wx.showToast({
      title: '刷新成功',
      icon: 'success'
    });
  },
  
  // 跳转到添加页面
  goToAdd() {
    wx.navigateTo({
      url: '/pages/my/my'
    });
  },
  
  // 处理日记点击
  onNoteTap(e) {
    const note = e.detail.note;
    console.log('父组件收到点击:', note);
    
    // 跳转到详情页
    wx.navigateTo({
      url: `/pages/detail/detail?note=${encodeURIComponent(JSON.stringify(note))}`
    });
  },
  
  // 初始化存储数据（可选：第一次运行时将默认数据保存到存储）
  initStorageData() {
    try {
      const storedDiaries = wx.getStorageSync('diaries');
      
      // 如果存储为空，初始化默认数据
      if (!storedDiaries || storedDiaries.length === 0) {
        console.log('初始化默认数据到存储');
        wx.setStorageSync('diaries', defaultData.notes || []);
      }
    } catch (error) {
      console.error('初始化存储数据失败:', error);
    }
  }
});