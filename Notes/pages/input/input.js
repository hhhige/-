// pages/input/input.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    diaryTitle: '',  // 从对话框传入的标题
    content: '',     // 日记内容
    images: [],      // 图片列表
    currentDate: ''  // 当前日期
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    console.log('输入页面加载，参数:', options);
    
    // 获取传递过来的标题
    if (options.title) {
      const title = decodeURIComponent(options.title);
      this.setData({
        diaryTitle: title
      });
      
      // 设置页面标题
      wx.setNavigationBarTitle({
        title: title || '添加日记'
      });
    }
    
    // 设置当前日期
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    this.setData({
      currentDate: dateStr
    });
  },

  // 输入框内容变化
  onContentInput(e) {
    this.setData({
      content: e.detail.value
    });
  },

  // 标题输入变化
  onTitleChange(e) {
    this.setData({
      diaryTitle: e.detail.value
    });
  },

  // 添加图片
  onAddImage() {
    const that = this;
    wx.chooseImage({
      count: 9 - that.data.images.length, // 最多9张
      sizeType: ['original', 'compressed'],
      sourceType: ['album', 'camera'],
      success(res) {
        const tempFilePaths = res.tempFilePaths;
        console.log('选择的图片路径:', tempFilePaths);
        
        const newImages = that.data.images.concat(tempFilePaths);
        that.setData({
          images: newImages
        });
      },
      fail(err) {
        console.error('选择图片失败:', err);
      }
    });
  },

  // 删除图片
  onDeleteImage(e) {
    const index = e.currentTarget.dataset.index;
    const images = this.data.images;
    images.splice(index, 1);
    this.setData({
      images: images
    });
  },

  // 预览图片
  onPreviewImage(e) {
    const index = e.currentTarget.dataset.index;
    wx.previewImage({
      current: this.data.images[index],
      urls: this.data.images
    });
  },

  // 保存日记
  onSaveDiary() {
    const { diaryTitle, content, images } = this.data;
    
    if (!diaryTitle.trim()) {
      wx.showToast({
        title: '请输入日记标题',
        icon: 'none'
      });
      return;
    }
    
    if (!content.trim()) {
      wx.showToast({
        title: '请输入日记内容',
        icon: 'none'
      });
      return;
    }
    
    // 处理图片路径，确保只保存临时路径
    const processedImages = this.processImages(images);
    
    // 创建日记对象
    const diary = {
      id: Date.now(), // 使用时间戳作为ID
      title: diaryTitle,
      content: content,
      images: processedImages,  // 使用处理后的图片
      date: new Date().toISOString(),
      author: '小闹钟',
      likes: 0,
      comments: 0,
      // 添加一个默认的封面图片字段，避免图片404错误
      // coverImage: processedImages.length > 0 ? processedImages[0] : '/assets/default-note.png'
    };
    
    console.log('保存的日记:', diary);
    
    // 保存到本地存储
    this.saveDiaryToStorage(diary);
    
    // 显示成功提示
    wx.showToast({
      title: '保存成功',
      icon: 'success',
      duration: 2000
    });
    
    // 延迟返回
    setTimeout(() => {
      wx.navigateBack();
    }, 1500);
  },

  // 处理图片路径，确保只保存有效的临时路径
  processImages(imageList) {
    if (!imageList || !Array.isArray(imageList)) {
      return [];
    }
    
    return imageList.filter(img => {
      // 只保留微信临时路径或网络路径
      return img && (img.startsWith('wxfile://') || 
                     img.startsWith('http://') || 
                     img.startsWith('https://'));
    }).map(img => {
      // 确保路径格式正确
      return img;
    });
  },

  // 保存到本地存储
  saveDiaryToStorage(diary) {
    try {
      // 获取已有的日记列表
      let diaries = wx.getStorageSync('diaries') || [];
      
      // 添加新日记
      diaries.push(diary); // 添加到末尾
      
      // 保存回存储
      wx.setStorageSync('diaries', diaries);
      
      console.log('日记保存到本地存储成功，总数:', diaries.length);
      console.log('存储的数据:', diaries);
      
      // 更新首页数据
      this.updateHomePage();
    } catch (error) {
      console.error('保存失败:', error);
      wx.showToast({
        title: '保存失败',
        icon: 'error'
      });
    }
  },

  // 更新首页数据
  updateHomePage() {
    // 获取当前页面栈
    const pages = getCurrentPages();
    if (pages.length < 2) return;
    
    // 找到首页（index页）
    for (let i = pages.length - 2; i >= 0; i--) {
      if (pages[i].route === 'pages/index/index') {
        const homePage = pages[i];
        
        // 检查首页是否有加载方法
        if (homePage.loadDiariesFromStorage) {
          homePage.loadDiariesFromStorage();
          console.log('首页数据已更新');
        } else {
          // 如果没有loadDiariesFromStorage方法，直接更新数据
          try {
            const diaries = wx.getStorageSync('diaries') || [];
            homePage.setData({ notes: diaries });
            console.log('直接更新首页数据');
          } catch (e) {
            console.error('更新首页数据失败:', e);
          }
        }
        break;
      }
    }
  },

  // 取消编辑
  onCancel() {
    wx.showModal({
      title: '提示',
      content: '确定要放弃编辑吗？',
      success: (res) => {
        if (res.confirm) {
          wx.navigateBack();
        }
      }
    });
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // 页面显示时，如果有未保存的数据可以恢复
    const pages = getCurrentPages();
    const currentPage = pages[pages.length - 1];
    console.log('input页面显示:', currentPage);
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    console.log('input页面卸载');
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    // 停止下拉刷新
    wx.stopPullDownRefresh();
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: this.data.diaryTitle || '我的日记',
      path: '/pages/index/index'
    };
  }
});