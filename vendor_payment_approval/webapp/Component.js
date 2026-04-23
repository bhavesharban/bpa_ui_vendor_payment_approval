sap.ui.define(
  [
    "sap/ui/core/UIComponent",
    "sap/ui/Device",
    "com/ibs/vendorpaymentapproval/model/models",
  ],
  function (UIComponent, Device, models) {
    "use strict";

    return UIComponent.extend(
      "com.ibs.vendorpaymentapproval.Component",
      {
        metadata: {
          manifest: "json",
        },

        /**
         * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
         * @public
         * @override
         */
        init: async function () {
          // call the base component's init function
          UIComponent.prototype.init.apply(this, arguments);

          // enable routing
          this.getRouter().initialize();

          // set the device model
          this.setModel(models.createDeviceModel(), "device");

          await this.setTaskModels();
          // var startupParameters = this.getComponentData().startupParameters;
          // startupParameters.inboxAPI.enableAllActions();
          // startupParameters.inboxAPI.enableAction("APPROVE");
          // startupParameters.inboxAPI.enableAction("ACCEPT");

          const approveOutcomeId = "approve";
          this.getInboxAPI().addAction(
            {
              action: "APPROVE",
              label: "Approve",
              type: "accept",
            },
            function () {
              this.completeTask(true, approveOutcomeId);
            },
            this
          );
          const rejectOutcomeId = "reject";
          this.getInboxAPI().addAction(
            {
              action: "REJECT",
              label: "Reject",
              type: "reject",
            },
            function () {
              this.completeTask(false, rejectOutcomeId);
            },
            this
          );
          // this.getInboxAPI().enableAllActions();
          this.getInboxAPI().enableAction("APPROVE");
          this.getInboxAPI().enableAction("REJECT");
        },

        setTaskModels: async function () {
          var that = this;
          const startupParameters = this.getComponentData().startupParameters;
          this.setModel(startupParameters.taskModel, "task");

          const taskContextModel = new sap.ui.model.json.JSONModel();
          this.setModel(taskContextModel, "context");

          try {
            const response = await fetch(`${this._getTaskInstancesBaseURL()}/context`, {
              method: "GET",
              headers: { "Content-Type": "application/json" },
            });
            const data = await response.json();
            data.items_details.sort(function (item, item2) {
              return Number(item.line_item_number) - Number(item2.line_item_number)
            })
            taskContextModel.setData(data);
            // var oModel = this.getModel("context");
            // var sDueDate = oModel.getProperty("/header_details/due_date");
            // var dDueDate=new Date(sDueDate)
            // oModel.setProperty("/header_details/due_date",dDueDate)
            console.log("Context data loaded:", data);
          } catch (error) {
            console.error("Error loading context data:", error);
          }
        },

        _getWorkflowRuntimeBaseURL: function () {
          var appId = this.getManifestEntry("/sap.app/id");
          var appPath = appId.replaceAll(".", "/");
          var appModulePath = jQuery.sap.getModulePath(appPath);

          return appModulePath + "/sap_process_automation_service/v1";
        },
        _getTaskInstancesBaseURL: function () {
          return (
            this._getWorkflowRuntimeBaseURL() +
            "/task-instances/" +
            this.getTaskInstanceID()
          );
        },

        getTaskInstanceID: function () {
          return this.getModel("task").getData().InstanceID;
        },

        getInboxAPI: function () {
          var startupParameters = this.getComponentData().startupParameters;
          return startupParameters.inboxAPI;
        },

        completeTask: async function (approvalStatus, outcomeId) {
          var oModel = this.getModel("context");
          var sDueDate = oModel.getProperty("/header_details/due_date");
          if (!sDueDate) {
            return;
          }
          var oToday = new Date();
          oToday.setHours(0, 0, 0, 0);

          var oDueDate = new Date(sDueDate);
          oDueDate.setHours(0, 0, 0, 0);

          if (oDueDate > oToday) {
            sap.m.MessageBox.error(
              "Approval is not allowed because the payment due date has not been reached yet."
            );
            return;
          }

          var sComment = oModel.getProperty("/approval_details/comment");
          var slevel = oModel.getProperty("/approval_details/level_count");
          if (slevel === 1) {
            oModel.setProperty("/approval_details/approver1_comment", sComment);
          }
          else if (slevel === 2) {
            oModel.setProperty("/approval_details/approver2_comment", sComment);
          }
          else if (slevel === 3) {
            oModel.setProperty("/approval_details/approver3_comment", sComment);
          }
          else if (slevel === 4) {
            oModel.setProperty("/approval_details/approver4_comment", sComment);
          }
          else if (slevel === 5) {
            oModel.setProperty("/approval_details/approver5_comment", sComment);
          }
          oModel.setProperty("/comment", sComment);
          oModel.setProperty("/approved", approvalStatus);
          await this._patchTaskInstance(outcomeId);
          this._refreshTaskList();
        },

        _patchTaskInstance: async function (outcomeId) {
          const context = this.getModel("context").getData();
          const data = {
            status: "COMPLETED",
            context: { ...context, comment: context.comment || '' },
            decision: outcomeId,
          };

          try {
            await fetch(this._getTaskInstancesBaseURL(), {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
                "X-CSRF-Token": await this._fetchToken(),
              },
              body: JSON.stringify(data),
            });
            await this._refreshTaskList();
          } catch (error) {
            console.error("Error updating task instance:", error);
          }
        },

        _fetchToken: function () {
          var fetchedToken;

          jQuery.ajax({
            url: this._getWorkflowRuntimeBaseURL() + "/xsrf-token",
            method: "GET",
            async: false,
            headers: {
              "X-CSRF-Token": "Fetch",
            },
            success(result, xhr, data) {
              fetchedToken = data.getResponseHeader("X-CSRF-Token");
            },
          });
          return fetchedToken;
        },

        _refreshTaskList: function () {
          this.getInboxAPI().updateTask("NA", this.getTaskInstanceID());
        },
      }
    );
  }
);
