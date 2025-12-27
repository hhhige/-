// pages/my/my.js
Page({
    /**
   * 页面的初始数据
   */
  data: {
    showTitleDialog: false,  // 控制标题对话框显示
    diaryTitle: '',           // 日记标题
    isCollected: false,
    isLiked: false,
    isMore: false,
    isNote: false
  },
  onAdd() {
    console.log('添加日记');
    // 显示标题输入对话框
    this.setData({
      showTitleDialog: true,
      diaryTitle: ''  // 清空之前的输入
    });
  },

  // 处理标题输入
  onTitleInput(e) {
    this.setData({
      diaryTitle: e.detail.value
    });
  },

  // 确认标题，跳转到输入页面
  confirmTitle() {
    const title = this.data.diaryTitle.trim();
    
    if (!title) {
      wx.showToast({
        title: '请输入日记标题',
        icon: 'none'
      });
      return;
    }

    console.log('日记标题:', title);
    
    // 关闭对话框
    this.setData({
      showTitleDialog: false
    });
    
    // 跳转到输入页面，并传递标题
    wx.navigateTo({
      url: `/pages/input/input?title=${encodeURIComponent(title)}`,
      fail: function(err) {
        console.error('跳转失败:', err);
        wx.showToast({
          title: '跳转失败',
          icon: 'none'
        });
      }
    });
  },

  // 取消输入标题
  cancelTitle() {
    this.setData({
      showTitleDialog: false,
      diaryTitle: ''
    });
    console.log('取消输入标题');
  },

  // 日记
  onNote() {
    this.setData({
      isNote: !this.data.isNote
    });
  },

  // 收藏
  onCollect() {
    this.setData({
      isCollected: !this.data.isCollected
    });
  },

  // 喜欢
  onLike() {
    this.setData({
      isLiked: !this.data.isLiked
    });
  },

  // 更多
  onMore() {
    this.setData({
      isMore: !this.data.isMore
    });
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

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
    // 页面显示时重置对话框状态
    this.setData({
      showTitleDialog: false
    });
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

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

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

  }
})