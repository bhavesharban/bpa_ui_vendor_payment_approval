sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "com/ibs/vendorpaymentapproval/model/formatter",
    "sap/ui/table/TablePersoController"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller,formatter,TablePersoController) {
        "use strict";
        var that;
        return Controller.extend("com.ibs.vendorpaymentapproval.controller.MyTaskUI", {
            formatter:formatter,
            onInit: function () {
                that = this;
                var oRouter = this.getOwnerComponent().getRouter().getRoute("RouteMyTaskUI");
			    oRouter.attachPatternMatched(this.handleRouteMatched, this);
                
                // var startupParameters = this.getComponentData().startupParameters;
                // startupParameters.inboxAPI.enableAllActions();
                // startupParameters.inboxAPI.enableAction("APPROVE");
                // startupParameters.inboxAPI.enableAction("REJECT");
                
            },
            extHookChangeMassApprovalButtons:function(oEvent){

            },
            handleRouteMatched: function (oEvent) {
                
            }

            // onOpenPersoDialog: function () {
            //   this._oTPC.openDialog();
            // }
        });
    });
