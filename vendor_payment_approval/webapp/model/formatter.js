jQuery.sap.declare("com.ibs.vendorpaymentapproval.model.formatter");

com.ibs.vendorpaymentapproval.model.formatter = {
    getNullDetails : function (sValue){
		if(sValue !== "" && sValue !== null && sValue !== undefined){
			return sValue;
		} else {
			return "NA";
		}
	},
	getDueDateDiffState: function (sDueDate) {
    if (!sDueDate) {
        return "None"
    }
    var oToday = new Date();
    oToday.setHours(0, 0, 0, 0);

    var oDueDate = new Date(sDueDate);
    oDueDate.setHours(0, 0, 0, 0);

    var iDiffTime = oDueDate.getTime() - oToday.getTime();
    var iDiffDays = Math.ceil(iDiffTime / (1000 * 60 * 60 * 24));

    // if (iDiffDays < 0) {
    //     return {
    //         text: "0",
    //         state: "Information" 
		
	// 	};
    // }
    // if (iDiffDays === 0) {
    //     return {
    //         text: "0",
    //         state: "Warning" 
    //     };
    // }
    // return {
    //     text: iDiffDays.toString(),
    //     state: "Error"
    // };
    if (iDiffDays < 0) {
        return "Error"
		};
    if (iDiffDays === 0) {
        return "Warning"
	}
    return "Information"
},
getDueDateDiffText: function (sDueDate) {
    if (!sDueDate) {
        return "0"
    }
    var oToday = new Date();
    oToday.setHours(0, 0, 0, 0);

    var oDueDate = new Date(sDueDate);
    oDueDate.setHours(0, 0, 0, 0);

    var iDiffTime = oDueDate.getTime() - oToday.getTime();
    var iDiffDays = Math.ceil(iDiffTime / (1000 * 60 * 60 * 24));

    if (iDiffDays < 0) {
        this.getView().getModel('context').setProperty('/process_details/approval_status',"OverDue");
        return "OverDue"
		};
    if (iDiffDays === 0) {
        this.getView().getModel('context').setProperty('/process_details/approval_status',"Due");
        return "Due"
	}
    if(iDiffDays > 0){
    var diffDays=iDiffDays.toString() + " Days Remaining"
    this.getView().getModel('context').setProperty('/process_details/approval_status',diffDays);
    return diffDays;
    }
}

}
