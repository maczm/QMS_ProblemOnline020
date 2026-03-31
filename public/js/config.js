window.config = {
  basePath: "/Apriso/Portal/VueProject/InspectionOnline/",
  render: "board1",
};
// 获取当前登录人window.Operator
window.Operator = "gw_wangzm26";
// 查询工位检验项列表
window.dataItem = function (Level, callback) {
  console.log(Level, "检验项查询参数");
  var data = {
    code: "0",
    msg: "查询成功",
    orderStatus: 0,
    workStation: "",
    wipOrderNo: "8888888888",
    productNo: "999999999999999",
    monthSequence: "8888-8888",
    vin: "9999999999",
    serialNo: "xxxxxxxxxxxxxx",
    dispositionItem: [
      {
        dispositionId: 101,
        isConfig: 1,
        dispositionDesc:
          "1112121111111111111111111111111121211111111111111111111111",
        dxDesc: "11",
        testAttribute: "",
        testBy: "gw_wangzm26",
        workCenter: "1",
        isHandle: 1,
        handleReMark: "1",
        handImgs: "1",
        handleBy: "1",
        isClose: 1,
        confirmReMark: "1",
        confirmImgs: "1",
        confirmBy: "1",
      },
    ],
    questionItem: [
      {
        questionId: 201,
        question: "201",
        imgs: "https://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg",
        testBy: "gw_wangzm26",
        workCenter: "1",
        isHandle: 1,
        handleReMark: "3",
        handImgs: "",
        handleBy: "3",
        isClose: 0,
        confirmReMark: "3",
        confirmImgs: "3",
        confirmBy: "3",
        respDept: "",
        respTeam: "",
        respEmployee: "",
        problemSource: "",
        isFit: 1,
        autoHandle: 1,
      },
      {
        questionId: 202,
        question: "202",
        imgs: "",
        testBy: "gw_wangzm26",
        workCenter: "1",
        isHandle: 1,
        handleReMark: "4",
        handImgs: "4",
        handleBy: "4",
        isClose: 1,
        confirmReMark: "4",
        confirmImgs: "4",
        confirmBy: "4",
        respDept: "",
        respTeam: "",
        respEmployee: "",
        problemSource: "",
      },
    ],
  };
  callback(data);
};
// 保存或提交
window.InspectionOnlineSaveAndSubmit = function (data, callback) {
  // 入参 data
  let obj = { code: "0", message: "保存成功" };
  callback(obj);
};
window.questionAdd = function (data, callback) {
  // 入参 data
  let obj = { questionId: 203, testBy: "gw_wangzm26" };
  callback(obj);
};
window.questionDel = function (data, callback) {
  // 入参 data
  console.log(data, "测试数据");
  callback(data);
};
window.inspectionAdd = function (data, callback) {
  // 入参 data
  let obj = { dispositionId: 103, testBy: "gw_wangzm26" };
  callback(obj);
};
window.inspectionDel = function (data, callback) {
  // 入参 data
  console.log(data, "测试数据");
  callback(data);
};
// 保存图片
window.saveImgFils = function (params, callback) {
  callback({
    code: 0,
    data: "https://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg",
  });
};
window.pushFeiShu = function (data, callback) {
  callback({ code: "0" });
};
window.InspectionOnlineSingleSave = function (data, callback) {
  // 入参 data
  let obj = { code: "0", message: "保存成功", handleBy: "gw_wangzm26" };
  callback(obj);
};
window.getRespDept = function (callback) {
  let obj = [
    { value: "1", label: "部门1" },
    { value: "2", label: "部门2" },
  ];
  callback(obj);
};
window.getRespTeam = function (callback) {
  let obj = [
    { value: "1", label: "班组1" },
    { value: "2", label: "班组2" },
  ];
  callback(obj);
};
window.getRespEmployee = function (callback) {
  let obj = [
    { value: "1", label: "员工1" },
    { value: "2", label: "员工2" },
  ];
  callback(obj);
};
window.getProblemSource = function (callback) {
  let obj = [
    {
      value: "1",
      label: "问题来源1",
    },
    {
      value: "2",
      label: "问题来源2",
    },
  ];
  callback(obj);
};
