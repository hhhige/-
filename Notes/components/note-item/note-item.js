// components/note-item/note-item.js
Component({

  /**
   * 组件的属性列表
   */
  properties: {
    note: {
      type: Object,
      value: {}
    }
  },

  /**
   * 组件的初始数据
   */
  data: {

  },

  /**
   * 组件的方法列表
   */
  methods: {
    gotoDetail() {
      wx.navigateTo({
        url: '/pages/detail/detail?note=' + JSON.stringify(this.properties.note),
      })
    }
  }
})