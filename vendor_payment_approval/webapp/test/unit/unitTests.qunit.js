/* global QUnit */
QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function () {
	"use strict";

	sap.ui.require([
		"comibs/vendor_payment_approval/test/unit/AllTests"
	], function () {
		QUnit.start();
	});
});
