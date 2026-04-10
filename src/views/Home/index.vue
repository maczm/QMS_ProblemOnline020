<template>
  <div class="home">
    <div class="collapse-container">
      <!-- 顶部固定区域 - 始终显示 -->
      <div class="fixed-section">
        <div class="fixed-content">
          <!-- 右侧：当前订单输入框和折叠按钮 -->
          <div class="right-panel">
            <div class="order-input">
              <el-input
                v-model="searchParam"
                @input="searchParam = $event.toUpperCase()"
                placeholder="订单号/月顺序号/VIN/钢印号"
                size="small"
                class="order-field"
              >
                <el-button
                  slot="append"
                  style="margin-right: 5px"
                  icon="el-icon-search"
                  @click="handleOrderSearch"
                ></el-button>
                <el-button
                  slot="append"
                  icon="el-icon-full-screen"
                  @click="onCamera('wipOrderNo')"
                  v-if="isApp"
                >
                </el-button>
              </el-input>
            </div>

            <div class="toggle-icon" @click="toggleCollapse">
              <i
                :class="isCollapsed ? 'el-icon-arrow-down' : 'el-icon-arrow-up'"
              ></i>
            </div>
          </div>
        </div>
      </div>
      <!-- 可折叠区域 -->
      <transition name="slide">
        <div class="collapsible-section" v-show="!isCollapsed">
          <div class="collapsible-content">
            <!-- 左侧：机型编码 -->
            <div class="left-panel">
              <div class="model-code-section">
                <div class="section-title">机型编码</div>
                <div class="model-code" v-if="modelCode">{{ modelCode }}</div>
                <div class="no-data" v-else>暂无机型编码</div>
              </div>
              <div class="model-code-section">
                <div class="section-title">订单号</div>
                <div class="model-code" v-if="currentOrder">
                  {{ currentOrder }}
                </div>
                <div class="no-data" v-else>暂无订单</div>
              </div>
            </div>

            <!-- 右侧：输入框区域 -->
            <div class="right-panel">
              <div class="input-section">
                <div class="input-row">
                  <div class="input-label">月顺序号</div>
                  <el-input
                    v-model="monthlySequence"
                    placeholder="请输入月顺序号"
                    size="small"
                    class="input-field"
                    disabled
                  >
                  </el-input>
                </div>

                <div class="input-row" v-if="false">
                  <div class="input-label">VIN码</div>
                  <el-input
                    v-model="frameNumber"
                    size="small"
                    class="input-field"
                    disabled
                  >
                  </el-input>
                </div>
                <div class="input-row">
                  <div class="input-label">序列号</div>
                  <el-input
                    v-model="serialNo"
                    size="small"
                    class="input-field"
                    disabled
                  >
                  </el-input>
                </div>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </div>
    <!-- 新增部分：单据状态和检验结果 -->
    <div class="inspection-container">
      <!-- 单据状态行 -->
      <div class="document-status">
        <div class="status-item">
          <span class="status-label">单据状态：</span>
          <span class="status-value">{{ documentStatus }}</span>
        </div>
        <div class="status-item">
          <span class="status-label">单据检验结果：</span>
          <span class="status-value">{{ inspectionResult }}</span>
        </div>
      </div>

      <!-- 问题区域 -->
      <div class="problem-section">
        <div class="section-header">
          <span class="section-title">问题</span>
          <el-radio-group v-model="showIsHandle" size="small">
            <el-radio-button label="0">未处置</el-radio-button>
            <el-radio-button label="1">已处置</el-radio-button>
            <el-radio-button label="2">已确认</el-radio-button>
          </el-radio-group>
        </div>
        <div class="problem-list">
          <div
            v-for="(problem, index) in filteredProblemList"
            :key="problem.questionId"
            class="problem-item"
            @click="
              customDisable(problem) === false
                ? handleOpenDialog(problem, index, 'problem')
                : null
            "
          >
            <div class="problem-content">
              <div class="problem-row">
                <span class="problem-label">问题{{ index + 1 }}：</span>
                <el-input
                  v-model="problem.question"
                  placeholder="请输入问题描述"
                  class="problem-input"
                  type="textarea"
                  autosize
                  disabled
                >
                </el-input>
                <el-button
                  type="primary"
                  size="small"
                  @click="pushFeiShu(problem, 'problem')"
                  class="push-btn"
                  :disabled="problem.pushStatus === 1"
                >
                  推送
                </el-button>
              </div>
              <!-- 问题图片 -->
              <div class="problem-row">
                <span class="problem-label">图片：</span>
                <div class="image-display-section">
                  <div class="image-display-container">
                    <div class="image-list-horizontal">
                      <div
                        v-for="(image, imgIndex) in problem.imageList"
                        :key="imgIndex"
                        class="image-item"
                        @click="handlePictureCardPreview(image)"
                      >
                        <img
                          :src="image.url"
                          :alt="image.name"
                          class="displayed-image"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <!-- 检验人 -->
              <div class="problem-row">
                <span class="problem-label">检验人：</span>
                <el-input
                  v-model="problem.testBy"
                  class="problem-input"
                  disabled
                >
                </el-input>
              </div>
              <!-- 工作中心 -->
              <div class="problem-row">
                <span class="problem-label">工作中心：</span>
                <el-input
                  v-model="problem.workCenter"
                  class="problem-input"
                  disabled
                >
                </el-input>
              </div>
              <div class="problem-row">
                <span class="problem-label">检验时间：</span>
                <el-input
                  v-model="problem.createdOn"
                  class="problem-input"
                  disabled
                >
                </el-input>
              </div>
              <div class="problem-row">
                <span class="problem-label">责任部门：</span>
                <el-select
                  v-model="problem.respDept"
                  filterable
                  disabled
                  size="small"
                >
                  <el-option
                    v-for="item in respDeptOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  >
                  </el-option>
                </el-select>
                <span class="problem-label">责任班组：</span>
                <el-select
                  v-model="problem.respTeam"
                  filterable
                  disabled
                  size="small"
                >
                  <el-option
                    v-for="item in respTeamOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  >
                  </el-option>
                </el-select>
              </div>
              <div class="problem-row">
                <span class="problem-label">责任人：</span>
                <el-select
                  v-model="problem.respEmployee"
                  disabled
                  size="small"
                >
                  <el-option
                    v-for="item in respEmployeeOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  >
                  </el-option>
                </el-select>
                <span class="problem-label">问题来源：</span>
                <el-select
                  v-model="problem.problemSource"
                  filterable
                  disabled
                  size="small"
                >
                  <el-option
                    v-for="item in problemSourceOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  >
                  </el-option>
                </el-select>
              </div>
              <div class="problem-row">
                <span class="problem-label">自动处置：</span>
                <el-radio-group
                  v-model="problem.autoHandle"
                  style="padding-top: 8px"
                  size="small"
                  disabled
                >
                  <el-radio :label="0">否</el-radio>
                  <el-radio :label="1">是</el-radio>
                </el-radio-group>

                <span
                  v-if="problem.isFTT === 1"
                  class="problem-label"
                  style="margin-left: 50px; color: red"
                  >质量门问题</span
                >
              </div>
              <!-- 是否处置 -->
              <div class="problem-row">
                <span style="color: #409eff" class="problem-label"
                  >是否处置：</span
                >
                <div class="radio-group-container">
                  <el-radio-group
                    v-model="problem.isHandle"
                    size="small"
                    style="padding-top: 8px"
                    @change="handleIsHandleChange(problem)"
                    disabled
                  >
                    <el-radio :label="0">否</el-radio>
                    <el-radio :label="1">是</el-radio>
                  </el-radio-group>
                </div>
              </div>
              <!-- 处置措施 -->
              <div class="problem-row">
                <span style="color: #409eff" class="problem-label"
                  >处置措施：</span
                >
                <el-input
                  v-model="problem.handleReMark"
                  placeholder="请输入处置措施"
                  class="problem-input"
                  v-keyboard-focus
                  type="textarea"
                  autosize
                  :disabled="customDisable(problem)"
                >
                </el-input>
              </div>
              <!-- 处置图片 -->
              <div class="problem-row">
                <span style="color: #409eff" class="problem-label"
                  >处置图片：</span
                >
                <div class="image-upload-section">
                  <div class="image-upload-container">
                    <!-- 图片列表水平滚动 -->
                    <div class="image-scroll-container">
                      <div class="image-list-horizontal">
                        <div
                          v-for="(image, imgIndex) in problem.handImageList"
                          :key="imgIndex"
                          class="image-item"
                          @click="handleHandPictureCardPreview(image)"
                        >
                          <img
                            :src="image.url"
                            :alt="image.name"
                            class="uploaded-image"
                          />
                          <div class="image-actions">
                            <i
                              class="el-icon-delete"
                              v-if="!customDisable(problem)"
                            ></i>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="image-count">
                    {{ problem.handImageList.length }}/30
                  </div>
                </div>
              </div>
              <!-- 处置人 -->
              <div class="problem-row">
                <span class="problem-label">处置人：</span>
                <el-input
                  v-model="problem.handleBy"
                  class="problem-input"
                  disabled
                >
                </el-input>
              </div>
              <!-- 是否确认 -->
              <div class="problem-row" v-if="showIsHandle === '2'">
                <span class="problem-label">是否确认：</span>
                <div class="radio-group-container">
                  <el-radio-group
                    v-model="problem.isClose"
                    size="small"
                    disabled
                  >
                    <el-radio :label="0">否</el-radio>
                    <el-radio :label="1">是</el-radio>
                  </el-radio-group>
                </div>
              </div>
              <!-- 确认人 -->
              <div class="problem-row" v-if="showIsHandle === '2'">
                <span class="problem-label">确认人：</span>
                <el-input
                  v-model="problem.confirmBy"
                  class="problem-input"
                  disabled
                >
                </el-input>
              </div>
              <!-- 确认备注 -->
              <div class="problem-row" v-if="showIsHandle === '2'">
                <span class="problem-label">确认备注：</span>
                <el-input
                  v-model="problem.confirmReMark"
                  class="problem-input"
                  type="textarea"
                  autosize
                  disabled
                >
                </el-input>
              </div>
              <!--图片展示区域 -->
              <div class="problem-row" v-if="showIsHandle === '2'">
                <span class="problem-label">确认图片：</span>
                <div class="image-display-section">
                  <div class="image-display-container">
                    <div class="image-list-horizontal">
                      <div
                        v-for="(image, imgIndex) in problem.confirmImageList"
                        :key="imgIndex"
                        class="image-item"
                        @click="handlePictureCardPreview(image)"
                      >
                        <img
                          :src="image.url"
                          :alt="image.name"
                          class="displayed-image"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 图片预览对话框 -->
    <el-dialog
      :visible.sync="dialogVisible"
      :append-to-body="true"
      fullscreen
      @close="resetPreviewTransform"
    >
      <div class="image-preview-container" @wheel.prevent="handleWheel">
        <img
          ref="previewImage"
          :src="dialogImageUrl"
          alt=""
          class="preview-image"
          :style="previewImageStyle"
          @load="onImageLoad"
          @touchstart="handleTouchStart"
          @touchmove="handleTouchMove"
          @touchend="handleTouchEnd"
        />
      </div>
      <div class="image-preview-toolbar">
        <button @click="zoomIn" class="toolbar-btn">+</button>
        <button @click="zoomOut" class="toolbar-btn">-</button>
        <button @click="resetPreviewTransform" class="toolbar-btn">1:1</button>
        <button @click="fitPreviewImage" class="toolbar-btn">适应</button>
      </div>
    </el-dialog>

    <!-- 问题项编辑对话框 -->
    <el-dialog
      :visible.sync="dialogProblemVisible"
      :append-to-body="true"
      fullscreen
      :showClose="true"
      style="padding: 0"
    >
      <div class="problem-row">
        <span class="problem-label">问题{{ dialogIndex + 1 }}：</span>
        <el-input
          v-model="dialogProblemData.question"
          placeholder="请输入问题描述"
          class="problem-input"
          type="textarea"
          autosize
          disabled
        >
        </el-input>
      </div>
      <!-- 问题图片 -->
      <div class="problem-row">
        <span class="problem-label">图片：</span>
        <div class="image-display-section">
          <div class="image-display-container">
            <div class="image-list-horizontal">
              <div
                v-for="(image, imgIndex) in dialogProblemData.imageList"
                :key="imgIndex"
                class="image-item"
                @click="handlePictureCardPreview(image)"
              >
                <img
                  :src="image.url"
                  :alt="image.name"
                  class="displayed-image"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- 检验人 -->
      <div class="problem-row">
        <span class="problem-label">检验人：</span>
        <el-input
          v-model="dialogProblemData.testBy"
          placeholder="检验人"
          class="problem-input"
          disabled
        >
        </el-input>
      </div>
      <div class="problem-row">
        <span class="problem-label">工作中心：</span>
        <el-input
          v-model="dialogProblemData.workCenter"
          class="problem-input"
          disabled
        ></el-input>
      </div>
      <div class="problem-row">
        <span class="problem-label">检验时间：</span>
        <el-input
          v-model="dialogProblemData.createdOn"
          class="problem-input"
          disabled
        >
        </el-input>
      </div>
      <div class="problem-row">
        <span class="problem-label">责任部门：</span>
        <el-select
          v-model="dialogProblemData.respDept"
          filterable
          size="small"
          disabled
        >
          <el-option
            v-for="item in respDeptOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
        <span class="problem-label">责任班组：</span>
        <el-select
          v-model="dialogProblemData.respTeam"
          filterable
          size="small"
          disabled
        >
          <el-option
            v-for="item in respTeamOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </div>
      <div class="problem-row">
        <span class="problem-label">责任人：</span>
        <el-select
          v-model="dialogProblemData.respEmployee"
          disabled
          size="small"
        >
          <el-option
            v-for="item in respEmployeeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
        <span class="problem-label">问题来源：</span>
        <el-select
          v-model="dialogProblemData.problemSource"
          filterable
          size="small"
          disabled
        >
          <el-option
            v-for="item in problemSourceOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </div>
      <!-- 是否处置 -->
      <div class="problem-row">
        <span style="color: #409eff" class="problem-label">是否处置：</span>
        <div class="radio-group-container">
          <el-radio-group
            v-model="dialogProblemData.isHandle"
            size="small"
            style="padding-top: 8px"
            @change="handleIsHandleChange(dialogProblemData)"
          >
            <el-radio :label="0">否</el-radio>
            <el-radio :label="1">是</el-radio>
          </el-radio-group>
        </div>
      </div>
      <!-- 处置措施 -->
      <div class="problem-row">
        <span style="color: #409eff" class="problem-label">处置措施：</span>
        <el-input
          v-model="dialogProblemData.handleReMark"
          placeholder="请输入处置措施"
          class="problem-input"
          v-keyboard-focus
          type="textarea"
          autosize
        >
        </el-input>
      </div>
      <!-- 处置图片 -->
      <div class="problem-row">
        <span style="color: #409eff" class="problem-label">处置图片：</span>
        <div class="image-upload-section">
          <div class="image-upload-container">
            <!-- 移动端上传按钮 -->
            <div
              v-if="!customDisable(dialogProblemData)"
              class="mobile-upload-btn"
              @click="handleMobileUpload(dialogProblemData.questionId)"
            >
              <i class="el-icon-plus"></i>
              <div class="upload-text">添加图片</div>
            </div>
            <!-- 图片列表水平滚动 -->
            <div class="image-scroll-container">
              <div class="image-list-horizontal">
                <div
                  v-for="(image, imgIndex) in dialogProblemData.handImageList"
                  :key="imgIndex"
                  class="image-item"
                  @click="handleHandPictureCardPreview(image)"
                >
                  <img
                    :src="image.url"
                    :alt="image.name"
                    class="uploaded-image"
                  />
                  <div class="image-actions">
                    <i
                      class="el-icon-delete"
                      v-if="!customDisable(dialogProblemData)"
                      @click.stop="
                        removeSingleHandImage(dialogProblemData, imgIndex)
                      "
                    ></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- 处置人 -->
      <div class="problem-row">
        <span class="problem-label">处置人：</span>
        <el-input
          v-model="dialogProblemData.handleBy"
          class="problem-input"
          disabled
        >
        </el-input>
      </div>
      <div class="fixed-action-buttons">
        <el-button
          type="primary"
          @click="handleCloseDialog('HandleQuestion')"
          class="save-btn"
          >保存并返回
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import keyboardMixin from "@/utils/keyboardMixin";

export default {
  name: "HomeView",
  mixins: [keyboardMixin],
  components: {},
  data() {
    return {
      // 判断是否是手机
      isApp: false,
      isCollapsed: true,
      searchTimer: null, // 防抖定时器
      currentWorkstation: "",
      currentOrder: "",
      monthlySequence: "",
      frameNumber: "",
      modelCode: "",
      searchParam: "",
      serialNo: "",

      respDeptOptions: [],
      respTeamOptions: [],
      respEmployeeOptions: [],
      problemSourceOptions: [],

      // 新增数据
      tableMaxHeight: 300,
      inspectionList: [],
      problemList: [],
      nextProblemId: 1,

      // 图片上传相关
      dialogImageUrl: "",
      dialogVisible: false,

      // 图片预览缩放相关
      previewScale: 1,
      previewTranslateX: 0,
      previewTranslateY: 0,
      startTouchDistance: 0,
      startTouchScale: 1,

      // 新增：存储查询返回的原始数据
      originalData: {
        workStation: "",
        wipOrderNo: "",
        productNo: "",
        monthSequence: "",
        vin: "",
        serialNo: "",
        dispositionItem: [],
        questionItem: [],
      },

      // 单项操作
      dialogTestData: {},
      dialogTestVisible: false,
      dialogProblemData: {},
      dialogProblemVisible: false,
      dialogIndex: -1,
      pushFlag: false,

      // 标签页
      showIsHandle: "0",
    };
  },
  mounted() {
    this.isApp = this.isAppEnvironment();
    // 设置表格最大高度为屏幕的1/3
    this.setTableMaxHeight();
    window.addEventListener("resize", this.setTableMaxHeight);
    window.getRespDept((res) => {
      console.log('获取责任部门返回：', JSON.parse(JSON.stringify(res)));
      this.respDeptOptions = res;
    });
    window.getRespTeam((res) => {
      this.respTeamOptions = res;
    });
    window.getRespEmployee((res) => {
      this.respEmployeeOptions = res;
    });
    window.getProblemSource((res) => {
      this.problemSourceOptions = res;
    });
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.setTableMaxHeight);
    // 清理防抖定时器
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }
  },
  computed: {
    // 计算单据状态
    documentStatus() {
      return this.originalData.orderStatus === 3 ? "已关闭" : "检验中";
    },

    // 计算检验结果
    inspectionResult() {
      return this.problemList.every((item) => item.isClose === 1)
        ? "合格"
        : "不合格";
    },

    // 过滤后的问题列表
    filteredProblemList() {
      // 先过滤空内容
      let list = this.problemList.filter(
        (problem) => problem.question && problem.question.trim() !== ""
      );
      if (this.showIsHandle === "0") {
        // 显示未处置的问题
        return list.filter((problem) => problem.isHandle !== 1);
      } else if (this.showIsHandle === "1") {
        // 显示已处置未确认的问题
        return list.filter(
          (problem) => problem.isHandle === 1 && problem.isClose !== 1,
        );
      } else {
        // 显示已处置已确认的问题
        return list.filter(
          (problem) => problem.isHandle === 1 && problem.isClose === 1,
        );
      }
    },

    // 图片预览样式计算属性
    previewImageStyle() {
      return {
        transform: `scale(${this.previewScale}) translate(${this.previewTranslateX}px, ${this.previewTranslateY}px)`,
        transition: this.isTransitioning ? "transform 0.2s ease" : "none",
      };
    },
  },
  methods: {
    handleCloseDialog(type) {
      this.syncProblemData();
      let saveData = {};
      if (type === "HandleInspection") {
      } else if (type === "HandleQuestion") {
        const questionId = this.dialogProblemData.questionId;
        const isHandle = this.dialogProblemData.isHandle;
        const handleReMark = this.dialogProblemData.handleReMark;
        const handImgs = this.dialogProblemData.handImgs;
        saveData = {
          flag: type,
          id: questionId,
          isHandle: isHandle,
          handleReMark: handleReMark,
          handleImg: handImgs,
        };
        if (handImgs.length === 0) {
          this.$message({
            message: "请至少上传一张处置图片",
            type: "warning",
            duration: 2000,
            showClose: true,
          });
          return;
        }
        this.dialogProblemVisible = false;
        console.log('处置问题参数：', JSON.parse(JSON.stringify(saveData)));
        // 保存数据
        window.InspectionOnlineSingleSave(saveData, (res) => {
          console.log('处置问题返回：', JSON.parse(JSON.stringify(res)));
          this.problemList.find(
            (item) => item.questionId === saveData.id,
          ).handleBy = res.handleBy;
        });
      }
    },
    handleOpenDialog(item, index, type) {
      if (this.pushFlag) {
        this.pushFlag = false;
        return;
      }
      this.dialogIndex = index;
      if (type === "inspection") {
        this.dialogTestData = item;
        // 避免图片预览被覆盖
        this.dialogTestVisible = this.dialogVisible !== true;
      } else if (type === "problem") {
        this.dialogProblemData = item;
        // 避免图片预览被覆盖
        this.dialogProblemVisible = this.dialogVisible !== true;
      }
    },
    // 推送飞书
    pushFeiShu(data, type) {
      this.pushFlag = true;
      this.$msgbox({
        title: "推送飞书",
        message: "是否推送飞书？再次推送需要退出重进",
        showCancelButton: true,
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        customClass: "my-message-box",
      })
        .then(() => {
          let pushData = {
            ...this.originalData,
          };
          if (type === "inspection") {
            pushData = {
              ...pushData,
              dispositionItem: this.originalData.dispositionItem.filter(
                (item) =>
                  item.dispositionId === data.dispositionId &&
                  item.testAttribute !== "OK" &&
                  item.dxDesc !== "" &&
                  item.dispositionDesc !== "",
              ),
              questionItem: [],
            };
            data.pushStatus = 1;
          } else if (type === "problem") {
            pushData = {
              ...pushData,
              questionItem: this.originalData.questionItem.filter(
                (item) =>
                  item.questionId === data.questionId && item.question !== "",
              ),
              dispositionItem: [],
            };
            data.pushStatus = 1;
          }
          console.log('推送飞书参数：', JSON.parse(JSON.stringify(pushData)));
          window.pushFeiShu(pushData, (res) => {
            console.log('推送飞书返回：', JSON.parse(JSON.stringify(res)));
            if (res.code === "0") {
              this.$message({
                message: "推送飞书成功",
                type: "success",
                duration: 500,
                showClose: true,
              });
            } else {
              this.$message({
                message: "推送飞书失败",
                type: "error",
                duration: 500,
                showClose: true,
              });
            }
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消推送",
          });
        });
    },
    customDisable(item) {
      return this.originalData.orderStatus === 3 || this.showIsHandle === "2";
    },
    // 扫码
    onCamera(type) {
      window.parent.OpenCamera &&
        window.parent.OpenCamera((res) => {
          if (res.code == 200) {
            this.searchParam = "";
            this.monthlySequence = "";
            this.frameNumber = "";
            if (type === "wipOrderNo") {
              this.searchParam = res.data;
            } else if (type === "vin") {
              this.frameNumber = res.data;
            } else {
              this.monthlySequence = res.data;
            }
            this.handleOrderSearch();
          }
        });
    },
    isAppEnvironment() {
      const userAgent = navigator.userAgent || navigator.vendor || window.opera;
      return (
        /iPad|iPhone|iPod/.test(userAgent) || // iOS devices
        /Android/.test(userAgent)
      );
    },
    isAndroid() {
      const userAgent = navigator.userAgent || navigator.vendor || window.opera;
      return /Android/.test(userAgent);
    },
    // 查询检验项和问题
    getData(value) {
      console.log('检验项查询参数：', JSON.parse(JSON.stringify(value)));
      window.dataItem(value, (data) => {
        console.log('查询检验项返回：', JSON.parse(JSON.stringify(data)));
        if (data.code === "0") {
          // 保存原始数据
          this.originalData = { ...data };
          // 剔除code和msg
          delete this.originalData.code;
          delete this.originalData.msg;

          // 更新界面数据
          this.updateUIWithData(data);
          this.$message({
            message: "查询成功",
            type: "success",
            duration: 500,
            showClose: true,
          });
        } else {
          this.$message({
            message: data.msg || "查询失败",
            type: "error",
            duration: 2000,
            showClose: true,
          });
        }
      });
    },
    // 使用查询返回的数据更新界面
    updateUIWithData(data) {
      // 更新输入框数据
      this.currentOrder = data.wipOrderNo || "";
      this.monthlySequence = data.monthSequence || "";
      this.frameNumber = data.vin || "";
      this.modelCode = data.productNo || "";

      // 更新检验项目表格数据
      this.inspectionList = (data.dispositionItem || []).map((item, index) => {
        let testAttribute = item.testAttribute === "OK" ? "OK" : "NG";
        return {
          ...item,
          index: index + 1,
          inspectionItem: item.dispositionDesc,
          testAttribute: testAttribute,
          pushStatus: 0,
        };
      });

      // 更新问题描述数据
      this.problemList = (data.questionItem || []).map((item) => {
        // 处理问题图片URL，将字符串分割为数组
        const imageUrls = item.imgs
          ? item.imgs.split(",").filter((url) => url.trim() !== "")
          : [];
        const imageList = imageUrls.map((url) => ({
          name: url.split("/").pop(),
          url: url,
        }));

        // 处理处置图片URL
        const handImageUrls = item.handImgs
          ? item.handImgs.split(",").filter((url) => url.trim() !== "")
          : [];
        const handImageList = handImageUrls.map((url) => ({
          name: url.split("/").pop(),
          url: url,
        }));

        // 处理确认图片URL
        const confirmImageUrls = item.confirmImgs
          ? item.confirmImgs.split(",").filter((url) => url.trim() !== "")
          : [];
        const confirmImageList = confirmImageUrls.map((url) => ({
          name: url.split("/").pop(),
          url: url,
        }));

        return {
          ...item,
          imageList: imageList,
          handImageList: handImageList,
          confirmImageList: confirmImageList,
          // 确保isHandle是数字类型
          isHandle: item.isHandle ? Number(item.isHandle) : 0,
          pushStatus: 0,
          autoHandle: item.autoHandle || 0,
          isFTT: item.isFTT || 0,
        };
      });
    },
    toggleCollapse() {
      this.isCollapsed = !this.isCollapsed;
    },
    // 构建查询参数
    buildQueryParams() {
      return {
        wipOrderNo: this.searchParam,
        vin: this.frameNumber,
        monthSequence: this.monthlySequence,
        workStation: "",
      };
    },
    // 处理订单搜索
    handleOrderSearch() {
      // 清除之前的定时器
      if (this.searchTimer) {
        clearTimeout(this.searchTimer);
      }

      // 设置新的定时器（500ms后执行）
      this.searchTimer = setTimeout(() => {
        const params = this.buildQueryParams();
        this.getData(params);
      }, 2000);
    },
    // 处理月顺序号搜索
    handleMonthlySequenceSearch() {
      const params = this.buildQueryParams();
      this.getData(params);
    },
    // 处理车架号搜索
    handleFrameNumberSearch() {
      const params = this.buildQueryParams();
      this.getData(params);
    },
    // 处理检验项是否处置变化
    handleInspectionIsHandleChange(inspection) {
      // 更新原始数据
      const originalInspection = this.originalData.dispositionItem.find(
        (p) => p.dispositionId === inspection.dispositionId,
      );
      if (originalInspection) {
        originalInspection.isHandle = inspection.isHandle;
      }
    },
    // 处理问题是否处置变化
    handleIsHandleChange(problem) {
      // 增加二次弹出确认
      if (problem.isHandle === 1) {
        this.$msgbox({
          title: "提示",
          message: "确定要标记为已处置吗？",
          showCancelButton: true,
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
          customClass: "my-message-box",
          showClose: false,
          closeOnPressEscape: false,
          closeOnClickModal: false,
        })
          .then(() => {
            // 用户点击了确定，保持已处置状态
            problem.isHandle = 1;
            this.syncProblemData();
          })
          .catch(() => {
            // 用户点击了取消，恢复未处置状态
            problem.isHandle = 0;
            this.syncProblemData();
          });
      } else {
        // 用户取消了已处置，直接更新数据
        this.syncProblemData();
      }
      // 更新原始数据
      const originalProblem = this.originalData.questionItem.find(
        (p) => p.questionId === problem.questionId,
      );
      if (originalProblem) {
        originalProblem.isHandle = problem.isHandle;
      }
    },
    // 设置表格最大高度
    setTableMaxHeight() {
      this.tableMaxHeight = window.innerHeight / 3;
    },
    // 图片压缩
    compressImage(file, maxWidth = 2048, maxHeight = 2048, quality = 0.90) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (e) => {
          const img = new Image();
          img.src = e.target.result;
          img.onload = () => {
            // 计算压缩后的尺寸
            let width = img.width;
            let height = img.height;
            
            if (width > maxWidth || height > maxHeight) {
              const ratio = Math.min(maxWidth / width, maxHeight / height);
              width = Math.floor(width * ratio);
              height = Math.floor(height * ratio);
            }
            
            // 创建canvas进行压缩
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            
            // 转为JPEG格式的base64
            const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
            console.log("图片压缩请求：", JSON.parse(JSON.stringify({
              原始尺寸: `${img.width}x${img.height}`,
              压缩后尺寸: `${width}x${height}`,
              压缩后大小: `${(compressedBase64.length / 1024).toFixed(1)}KB`
            })));
            resolve(compressedBase64);
          };
          img.onerror = (error) => reject(error);
        };
        reader.onerror = (error) => reject(error);
      });
    },
    // 上传单张处置图片
    async uploadSingleHandImage(base64Data, questionId) {
      return new Promise((resolve, reject) => {
        const params = {
          url: [base64Data],
          id: questionId,
          FilePicker: base64Data,
        };
        window.saveImgFils(params, (response) => {
          if (response.code == 0) {
            resolve(response.data);
          } else {
            reject(new Error(response.msg || "图片上传失败"));
          }
        });
      });
    },
    // 移除单张处置图片
    removeSingleHandImage(problem, imgIndex) {
      // 从处置图片列表中移除
      problem.handImageList.splice(imgIndex, 1);
      // 更新handImgs字段
      problem.handImgs = problem.handImageList.map((f) => f.url).join(",");
      // 同步到原始数据
      this.syncProblemData();

      this.$message({
        type: "success",
        message: "删除成功!",
      });
    },
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url;
      this.dialogVisible = true;
    },
    handleHandPictureCardPreview(file) {
      this.dialogImageUrl = file.url;
      this.dialogVisible = true;
    },
    // 保存数据
    async save() {
      try {
        // 确保问题数据同步
        this.syncProblemData();
        this.syncInspectionData();
        let saveData = {
          ...this.originalData,
          questionItem: this.originalData.questionItem.filter(
            (item) => item.handleBy === window.Operator || item.handleBy === "",
          ),
          dispositionItem: this.originalData.dispositionItem.filter(
            (item) => item.handleBy === window.Operator || item.handleBy === "",
          ),
          flag: "Handle",
        };
        console.log('保存提交参数：', JSON.parse(JSON.stringify(saveData)));

        // 调用保存接口
        window.InspectionOnlineSaveAndSubmit(saveData, (response) => {
          console.log('保存提交返回：', JSON.parse(JSON.stringify(response)));
          if (response.code === 0 || response.code === "0") {
            this.$message({
              message: "保存成功",
              type: "success",
            });
          } else {
            this.$message({
              message: response.msg || "保存失败",
              type: "error",
            });
          }
        });
      } catch (error) {
        console.error("保存失败:", error);
        this.$message({
          message: "保存失败: " + error.message,
          type: "error",
        });
      }
    },
    syncProblemData() {
      this.originalData.questionItem = this.problemList.map((problem) => {
        // 查找原始数据中是否已存在该问题
        const originalProblem =
          this.originalData.questionItem?.find(
            (p) => p.questionId === problem.questionId,
          ) || {};

        return {
          ...originalProblem,
          questionId: problem.questionId,
          question: problem.question,
          imgs: problem.imgs,
          imageList: problem.imageList,
          handImageList: problem.handImageList,
          testBy: problem.testBy,
          isHandle: problem.isHandle,
          handleReMark: problem.handleReMark,
          handImgs: problem.handImgs,
          handleBy: problem.handleBy,
          isClose: problem.isClose,
          confirmReMark: problem.confirmReMark,
          confirmImgs: problem.confirmImgs,
          confirmBy: problem.confirmBy,
          respDept: problem.respDept,
          respTeam: problem.respTeam,
          respEmployee: problem.respEmployee,
          problemSource: problem.problemSource,
          autoHandle:
            problem.autoHandle !== undefined
              ? problem.autoHandle
              : originalProblem.autoHandle || 0,
          isFTT:
            problem.isFTT !== undefined
              ? problem.isFTT
              : originalProblem.isFTT || 0,
        };
      });
    },
    syncInspectionData() {
      this.originalData.dispositionItem = this.inspectionList.map(
        (inspection) => {
          // 查找原始数据中是否已存在该问题
          const originalInspection =
            this.originalData.dispositionItem?.find(
              (p) => p.dispositionId === inspection.dispositionId,
            ) || {};
          return {
            ...originalInspection,
            dispositionId: inspection.dispositionId,
            dispositionDesc: inspection.dispositionDesc,
            dxDesc: inspection.dxDesc,
            testAttribute: inspection.testAttribute,
            testBy: inspection.testBy,
            isHandle: inspection.isHandle,
            handleReMark: inspection.handleReMark,
            handImgs: inspection.handImgs,
            handleBy: inspection.handleBy,
            isClose: inspection.isClose,
            confirmReMark: inspection.confirmReMark,
            confirmImgs: inspection.confirmImgs,
            confirmBy: inspection.confirmBy,
          };
        },
      );
    },
    // 移动端图片上传处理
    handleMobileUpload(questionId) {
      if (this.isAndroid()) {
        // Android 直接调用相机
        const fileInputCamera = document.createElement("input");
        fileInputCamera.type = "file";
        fileInputCamera.accept = "image/*";
        fileInputCamera.capture = "environment"; // 强制使用相机
        fileInputCamera.style.position = "fixed";
        fileInputCamera.style.zIndex = "9999";

        const imgLength =
          this.problemList
            .find((problem) => problem.questionId === questionId)
            ?.handImgs?.split(",") || [];

        fileInputCamera.onchange = async (event) => {
          const files = Array.from(event.target.files);
          if (files.length + imgLength.length > 30) {
            this.$message.warning(
              `最多只能上传30张图片，您已经选择了${imgLength.length}张，这次选择了${files.length}张`,
            );
            return;
          }
          await this.processSelectedFiles(files, questionId);
        };
        fileInputCamera.click();
      } else {
        // 其他设备维持现状：显示选择对话框
        const fileInputCamera = document.createElement("input");
        fileInputCamera.type = "file";
        fileInputCamera.accept = "image/*";
        fileInputCamera.capture = "environment"; // 强制使用相机
        fileInputCamera.style.position = "fixed";
        fileInputCamera.style.zIndex = "9999";

        const fileInputGallery = document.createElement("input");
        fileInputGallery.type = "file";
        fileInputGallery.accept = "image/*";
        fileInputGallery.multiple = true;
        fileInputGallery.style.position = "fixed";
        fileInputGallery.style.zIndex = "9999";

        const imgLength =
          this.problemList
            .find((problem) => problem.questionId === questionId)
            ?.handImgs?.split(",") || [];

        // 显示选择对话框
        this.$msgbox({
          title: "上传图片",
          message: "请选择图片来源",
          showCancelButton: true,
          showClose: false,
          closeOnPressEscape: false,
          closeOnClickModal: false,
          confirmButtonText: "拍照",
          cancelButtonText: "从相册选择",
          customClass: "my-message-box",
        })
          .then(() => {
            // 用户选择拍照
            fileInputCamera.onchange = async (event) => {
              const files = Array.from(event.target.files);
              if (files.length + imgLength.length > 30) {
                this.$message.warning(
                  `最多只能上传30张图片，您已经选择了${imgLength.length}张，这次选择了${files.length}张`,
                );
                return;
              }
              await this.processSelectedFiles(files, questionId);
            };
            fileInputCamera.click();
          })
          .catch(() => {
            // 用户选择从相册选择
            fileInputGallery.onchange = async (event) => {
              const files = Array.from(event.target.files);
              if (files.length + imgLength.length > 30) {
                this.$message.warning(
                  `最多只能上传30张图片，您已经选择了${imgLength.length}张，这次选择了${files.length}张`,
                );
                return;
              }
              await this.processSelectedFiles(files, questionId);
            };
            fileInputGallery.click();
          });
      }
    },
    // 处理选中的文件
    async processSelectedFiles(files, questionId) {
      const problem = this.problemList.find((p) => p.questionId === questionId);
      if (!problem) return;
      this.$message.info("正在上传图片，请稍候...");
      try {
        // 处理每个选中的文件
        for (const file of files) {
          // 转换为base64
          const base64Data = await this.compressImage(file);
          // 上传图片
          const serverUrl = await this.uploadSingleHandImage(
            base64Data,
            questionId,
          );
          // 创建图片对象并添加到列表
          const newImage = {
            name: file.name,
            url: serverUrl,
            raw: file,
          };
          problem.handImageList.push(newImage);
        }
        problem.handImgs = problem.handImageList.map((f) => f.url).join(",");
        // 同步到原始数据
        this.syncProblemData();
        this.$message.success("图片上传成功");
      } catch (error) {
        console.error("图片上传失败:", error);
        this.$message.error("图片上传失败: " + error.message);
      }
    },
    // 图片预览缩放相关方法
    zoomIn() {
      this.previewScale *= 1.2;
    },
    zoomOut() {
      this.previewScale /= 1.2;
      if (this.previewScale < 0.1) {
        this.previewScale = 0.1;
      }
    },
    handleWheel(event) {
      if (event.deltaY < 0) {
        this.zoomIn();
      } else {
        this.zoomOut();
      }
    },
    resetPreviewTransform() {
      this.previewScale = 1;
      this.previewTranslateX = 0;
      this.previewTranslateY = 0;
    },
    fitPreviewImage() {
      this.resetPreviewTransform();
      this.$nextTick(() => {
        const image = this.$refs.previewImage;
        if (image && image.offsetWidth > 0 && image.offsetHeight > 0) {
          const scaleX = window.innerWidth / image.offsetWidth;
          const scaleY = window.innerHeight / image.offsetHeight;
          this.previewScale = Math.min(scaleX, scaleY);
        }
      });
    },
    onImageLoad() {
      this.fitPreviewImage();
    },
    // 触摸事件处理
    handleTouchStart(event) {
      if (event.touches.length === 2) {
        // 双指触摸，准备缩放
        this.startTouchDistance = this.getTouchDistance(event.touches);
        this.startTouchScale = this.previewScale;
      }
    },
    handleTouchMove(event) {
      if (event.touches.length === 2) {
        // 双指移动，执行缩放
        event.preventDefault();
        const currentDistance = this.getTouchDistance(event.touches);
        this.previewScale =
          this.startTouchScale * (currentDistance / this.startTouchDistance);

        // 限制缩放范围
        if (this.previewScale < 0.1) {
          this.previewScale = 0.1;
        } else if (this.previewScale > 10) {
          this.previewScale = 10;
        }
      }
    },
    handleTouchEnd() {
      // 重置触摸距离
      this.startTouchDistance = 0;
    },
    // 计算双指间距离
    getTouchDistance(touches) {
      const dx = touches[0].clientX - touches[1].clientX;
      const dy = touches[0].clientY - touches[1].clientY;
      return Math.sqrt(dx * dx + dy * dy);
    },
  },
};
</script>

<style scoped lang="scss">
.dl-conclusion {
  font-weight: bold;
  padding: 5px;
  border-radius: 4px;

  &.OK {
    color: #67c23a;
    background-color: #f0f9eb;
  }

  &.NG {
    color: #f56c6c;
    background-color: #fef0f0;
  }
}

.home {
  min-height: 100vh;
  overflow-y: auto;
  background-color: #f5f7fa;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-bottom: 80px;
  /* 为底部固定按钮留出空间 */
  box-sizing: border-box;
}

.collapse-container {
  position: relative;
  width: 100%;
  max-width: 800px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.fixed-section {
  padding: 15px 5px;
  border-bottom: 1px solid #eaeaea;
  background: white;
}

.fixed-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.left-panel {
  flex: 1;
}

.right-panel {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 15px;
}

.workstation-info {
  .label {
    font-size: 12px;
    color: #909399;
    margin-bottom: 4px;
  }

  .value {
    font-size: 16px;
    font-weight: 500;
    color: #303133;
    cursor: pointer;

    &:hover {
      color: #409eff;
      text-decoration: underline;
    }
  }

  .placeholder {
    font-size: 14px;
    color: #c0c4cc;
    cursor: pointer;

    &:hover {
      color: #409eff;
    }
  }
}

.order-input {
  width: 350px;
}

.toggle-icon {
  position: absolute;
  left: 50%;
  bottom: -18px;
  margin-left: -18px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #f5f7fa;
  color: #0a0a0a;
  cursor: pointer;

  &:hover {
    background: #e4e7ed;
  }
}

.collapsible-section {
  padding: 15px;
  background: white;
}

.collapsible-content {
  display: flex;
  margin-bottom: 20px;
  gap: 15px;
}

.model-code-section {
  flex: 1;

  .section-title {
    font-size: 14px;
    color: #606266;
    margin-bottom: 8px;
  }

  .model-code {
    font-size: 16px;
    color: #303133;
    padding: 8px 12px;
    background: #f5f7fa;
    border-radius: 6px;
    min-height: 40px;
    display: flex;
    align-items: center;
  }

  .no-data {
    font-size: 14px;
    color: #c0c4cc;
    padding: 8px 12px;
    background: #f5f7fa;
    border-radius: 6px;
    text-align: center;
    min-height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.input-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.input-row {
  display: flex;
  flex-direction: column;

  .input-label {
    font-size: 14px;
    color: #606266;
    margin-bottom: 6px;
  }

  .input-field {
    width: 100%;
  }
}

.special-config-section {
  .section-title {
    font-size: 14px;
    color: #606266;
    margin-bottom: 8px;
  }

  .special-config {
    font-size: 16px;
    color: #303133;
    padding: 8px 12px;
    background: #f5f7fa;
    border-radius: 6px;
  }

  .no-data {
    font-size: 14px;
    color: #c0c4cc;
    padding: 8px 12px;
    background: #f5f7fa;
    border-radius: 6px;
    text-align: center;
  }
}

/* 展开/折叠动画 */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
  max-height: 300px;
}

.slide-enter,
.slide-leave-to {
  opacity: 0;
  max-height: 0;
  transform: translateY(-10px);
}

/* 新增样式 */
.inspection-container {
  width: 100%;
  max-width: 800px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  box-sizing: border-box;
  margin-bottom: 20px;
}

.document-status {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
  padding-top: 3px;

  .status-item {
    .status-label {
      font-size: 14px;
      color: #606266;
    }

    .status-value {
      font-size: 14px;
      font-weight: 500;
      color: #303133;
    }
  }
}

.inspection-table-container {
  margin-bottom: 15px;

  .inspection-table {
    width: 100%;
  }
}

.problem-section {
  margin-bottom: 15px;

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;

    .section-title {
      font-size: 16px;
      font-weight: 500;
      color: #303133;
    }

    .add-btn {
      // padding: 6px 12px;
      background: #409eff !important;
      color: #ffff !important;
    }
  }

  :deep(.handle-is-handle-confirm) {
    .el-message-box__title {
      color: #f56c6c;
      font-weight: 300;
      font-size: 16px;
    }

    .el-message-box__message {
      font-size: 15px;
      color: #303133;
    }

    .el-message-box__btns .el-button--primary {
      background-color: #409eff;
      border-color: #409eff;
      color: #fff;
    }
  }

  .problem-list {
    .problem-item {
      border: 1px solid #eaeaea;
      border-radius: 6px;
      padding: 10px;
      margin-bottom: 10px;

      .problem-content {
        .problem-row {
          display: flex;
          align-items: flex-start;
          margin-bottom: 10px;

          .problem-label {
            width: 80px;
            font-size: 14px;
            color: #606266;
            line-height: 32px;
            flex-shrink: 0;
          }

          .problem-input {
            flex: 1;
            margin-right: 10px;
          }

          .remove-btn {
            flex-shrink: 0;
            background: #f56c6c !important;
            color: #fff !important;
          }

          .image-display-section {
            flex: 1;

            .image-display-container {
              .image-list-horizontal {
                display: flex;
                gap: 10px;
                flex-wrap: wrap;

                .image-item {
                  position: relative;
                  width: 80px;
                  height: 80px;
                  flex-shrink: 0;
                  border-radius: 6px;
                  overflow: hidden;
                  border: 1px solid #eaeaea;
                  cursor: pointer;
                  transition: all 0.3s;

                  &:hover {
                    border-color: #409eff;
                  }

                  .displayed-image {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                  }
                }
              }
            }
          }

          .image-upload-section {
            flex: 1;
            position: relative;

            .image-upload-container {
              display: flex;
              align-items: flex-start;
              gap: 10px;
              width: 100%;

              /* 上传按钮样式 */
              .image-uploader {
                flex-shrink: 0;

                ::v-deep .el-upload--picture-card {
                  width: 80px;
                  height: 80px;
                  line-height: 80px;
                  border-radius: 6px;
                  border: 1px dashed #d9d9d9;
                  background-color: #fafafa;
                  display: flex;
                  align-items: center;
                  justify-content: center;

                  &:hover {
                    border-color: #409eff;
                  }

                  i {
                    font-size: 20px;
                    color: #8c939d;
                  }
                }

                /* 隐藏默认的图片列表 */
                ::v-deep .el-upload-list--picture-card {
                  display: none;
                }
              }

              /* 图片横向滚动容器 */
              .image-scroll-container {
                flex: 1;
                width: 100px;
                overflow-x: auto;
                overflow-y: hidden;
                padding-bottom: 5px;

                .image-list-horizontal {
                  display: flex;
                  gap: 10px;
                  width: max-content;
                  min-height: 82px;

                  .image-item {
                    position: relative;
                    width: 80px;
                    height: 80px;
                    flex-shrink: 0;
                    border-radius: 6px;
                    overflow: hidden;
                    border: 1px solid #eaeaea;
                    cursor: pointer;
                    transition: all 0.3s;

                    &:hover {
                      border-color: #409eff;

                      .image-actions {
                        opacity: 1;
                      }
                    }

                    .uploaded-image {
                      width: 100%;
                      height: 100%;
                      object-fit: cover;
                    }

                    .image-actions {
                      position: absolute;
                      top: 0;
                      right: 0;
                      background: rgba(0, 0, 0, 0.7);
                      border-radius: 0 0 0 6px;
                      padding: 2px;
                      opacity: 0;
                      transition: opacity 0.3s;

                      i {
                        color: white;
                        font-size: 14px;
                        padding: 2px;

                        &:hover {
                          color: #f56c6c;
                        }
                      }
                    }
                  }
                }
              }
            }

            .image-count {
              position: absolute;
              bottom: 5px;
              right: 5px;
              background: rgba(0, 0, 0, 0.5);
              color: white;
              padding: 2px 6px;
              border-radius: 10px;
              font-size: 12px;
            }
          }
        }
      }
    }
  }
}

.problem-row {
  display: flex;
  align-items: flex-start;
  margin-bottom: 10px;

  .problem-label {
    width: 80px;
    font-size: 14px;
    color: #606266;
    line-height: 32px;
    flex-shrink: 0;
  }

  .problem-input {
    flex: 1;
    margin-right: 10px;
  }

  .remove-btn {
    flex-shrink: 0;
    background: #f56c6c !important;
    color: #fff !important;
  }

  .push-btn {
    flex-shrink: 0;
    background: #409eff !important;
    color: #fff !important;
    padding-left: 5px !important;
    padding-right: 5px !important;
    margin-left: 5px !important;
  }

  .push-btn.is-disabled {
    flex-shrink: 0;
    background: #787878 !important;
    color: #fff !important;
    padding-left: 5px !important;
    padding-right: 5px !important;
    margin-left: 5px !important;
  }

  .image-display-section {
    flex: 1;

    .image-display-container {
      .image-list-horizontal {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;

        .image-item {
          position: relative;
          width: 80px;
          height: 80px;
          flex-shrink: 0;
          border-radius: 6px;
          overflow: hidden;
          border: 1px solid #eaeaea;
          cursor: pointer;
          transition: all 0.3s;

          &:hover {
            border-color: #409eff;
          }

          .displayed-image {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
        }
      }
    }
  }

  .image-upload-section {
    flex: 1;
    position: relative;

    .image-upload-container {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      width: 100%;

      /* 上传按钮样式 */
      .image-uploader {
        flex-shrink: 0;

        ::v-deep .el-upload--picture-card {
          width: 80px;
          height: 80px;
          line-height: 80px;
          border-radius: 6px;
          border: 1px dashed #d9d9d9;
          background-color: #fafafa;
          display: flex;
          align-items: center;
          justify-content: center;

          &:hover {
            border-color: #409eff;
          }

          i {
            font-size: 20px;
            color: #8c939d;
          }
        }

        /* 隐藏默认的图片列表 */
        ::v-deep .el-upload-list--picture-card {
          display: none;
        }
      }

      /* 图片横向滚动容器 */
      .image-scroll-container {
        flex: 1;
        width: 100px;
        overflow-x: auto;
        overflow-y: hidden;
        padding-bottom: 5px;

        .image-list-horizontal {
          display: flex;
          gap: 10px;
          width: max-content;
          min-height: 82px;

          .image-item {
            position: relative;
            width: 80px;
            height: 80px;
            flex-shrink: 0;
            border-radius: 6px;
            overflow: hidden;
            border: 1px solid #eaeaea;
            cursor: pointer;
            transition: all 0.3s;

            &:hover {
              border-color: #409eff;

              .image-actions {
                opacity: 1;
              }
            }

            .uploaded-image {
              width: 100%;
              height: 100%;
              object-fit: cover;
            }

            .image-actions {
              position: absolute;
              top: 0;
              right: 0;
              background: rgba(0, 0, 0, 0.7);
              border-radius: 0 0 0 6px;
              padding: 2px;
              opacity: 0;
              transition: opacity 0.3s;

              i {
                color: white;
                font-size: 14px;
                padding: 2px;

                &:hover {
                  color: #f56c6c;
                }
              }
            }
          }
        }
      }
    }

    .image-count {
      position: absolute;
      bottom: 5px;
      right: 5px;
      background: rgba(0, 0, 0, 0.5);
      color: white;
      padding: 2px 6px;
      border-radius: 10px;
      font-size: 12px;
    }
  }
}

/* 移动端上传按钮样式 */
.mobile-upload-btn {
  width: 80px;
  height: 80px;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  background-color: #fafafa;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;

  &:hover {
    border-color: #409eff;
  }

  i {
    font-size: 20px;
    color: #8c939d;
    margin-bottom: 5px;
  }

  .upload-text {
    font-size: 12px;
    color: #8c939d;
  }
}

/* 横向滚动条样式 */
.image-scroll-container::-webkit-scrollbar {
  height: 6px;
}

.image-scroll-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.image-scroll-container::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.image-scroll-container::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 底部固定按钮 - 修改为居中显示单个按钮 */
.fixed-action-buttons {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  padding: 15px;
  background: white;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
  z-index: 1000;

  .save-btn,
  .submit-btn {
    width: 100%;
    // padding: 12px;
    font-size: 16px;
  }

  .save-btn {
    background: #409eff !important;
    color: #fff !important;
  }

  .submit-btn {
    background: #67c23a !important;
    color: #fff !important;
  }
}

/* Element UI 输入框样式调整 */
::v-deep .el-input__inner {
  border-radius: 6px;
}

::v-deep .el-input__prefix {
  display: flex;
  align-items: center;
}

/* 表格样式调整 */
::v-deep .inspection-table .el-table__header-wrapper th {
  background-color: #f5f7fa;
  color: #606266;
  font-weight: 500;
  padding: 8px 0;
}

/* 图片预览样式 */
.image-preview-container {
  position: relative;
  width: 100%;
  height: calc(100vh - 100px);
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}

.preview-image {
  max-width: 100%;
  max-height: 100%;
  transform-origin: center center;
}

.image-preview-toolbar {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
  background: rgba(0, 0, 0, 0.7);
  padding: 10px;
  border-radius: 20px;
}

.toolbar-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: white;
  border: none;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: #f0f0f0;
  }
}

::v-deep .inspection-table .el-table__body tr:hover > td {
  background-color: #f5f7fa;
}

/* 单选框组样式调整 */
.radio-group-container {
  display: flex;
  justify-content: flex-start;
}

::v-deep .el-radio-group {
  display: flex;
  white-space: nowrap;
  padding-top: 8px;
}

::v-deep .el-radio {
  margin-right: 8px;
}

/* 确保表格不出现水平滚动条 */
::v-deep .inspection-table .el-table {
  width: 100% !important;
}

::v-deep .inspection-table .el-table__body-wrapper {
  overflow-x: hidden;
}

/* 调整表格列宽，使检验项目更宽 */
::v-deep .inspection-table .el-table__header th:nth-child(2) {
  min-width: 220px;
}

/* 工位选择对话框样式 */
.dialog-footer {
  text-align: right;
  padding-top: 20px;
}

textarea {
  min-width: 85px !important;
}
</style>
