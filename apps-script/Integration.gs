/**
 * Meal Management - Vercel / Apps Script JSON bridge
 * Add this file to the SAME Apps Script project as the existing Code.gs.
 *
 * Configure the deployment URL in Vercel as GAS_WEB_APP_URL.
 * This file provides the JSON contract consumed by src/api.ts.
 */

const MEAL_PHOTO_FOLDER_ID = "1aRR-qmFYADEPTmnlJXoI8q8R_1i3EOYH";

/**
 * Run once manually from Apps Script editor as the script owner.
 * It verifies access and saves the supplied private Drive folder ID.
 * It does not create a new folder and does not make files public.
 */
function configureMealPhotoFolder() {
  const folder = DriveApp.getFolderById(MEAL_PHOTO_FOLDER_ID);
  PropertiesService.getScriptProperties().setProperty("MEAL_PHOTO_FOLDER_ID", folder.getId());
  return {
    success: true,
    folderName: folder.getName(),
    folderId: folder.getId()
  };
}

/**
 * JSON API entry point used by the Vercel server-side proxy.
 * All authentication, eligibility, QR validation and redemption remain server-side.
 */
function doPost(e) {
  try {
    const body = e && e.postData && e.postData.contents
      ? JSON.parse(e.postData.contents)
      : {};
    const action = String(body.action || "");
    const data = routeMealAction_(action, body);
    return jsonMealResponse_({ ok: true, data: data });
  } catch (err) {
    return jsonMealResponse_({
      ok: false,
      code: "REQUEST_FAILED",
      message: err && err.message ? err.message : "تعذر تنفيذ الطلب."
    });
  }
}

function jsonMealResponse_(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}

function routeMealAction_(action, p) {
  switch (action) {
    case "employeeLogin": {
      const r = employeeLogin(String(p.employeeId || ""), String(p.pin || ""));
      return {
        sessionToken: r.session,
        employee: {
          id: r.employee.id,
          name: r.employee.name,
          department: r.employee.department || "",
          hasPhoto: !!r.employee.hasPhoto
        },
        status: r.mealStatus && r.mealStatus.available ? "AVAILABLE" : "REDEEMED"
      };
    }
    case "cashierLogin": {
      const r = cashierLogin(String(p.cashierId || p.username || ""), String(p.pin || ""));
      return {
        sessionToken: r.session,
        cashier: {
          id: r.cashier.id,
          name: r.cashier.name,
          cafeteriaId: r.cashier.cafeteriaId,
          cafeteria: r.cashier.cafeteriaName
        }
      };
    }
    case "getMealStatus": {
      const r = employeeStatus(String(p.sessionToken || ""));
      return {
        status: r.mealStatus && r.mealStatus.available ? "AVAILABLE" : "REDEEMED",
        message: r.mealStatus && r.mealStatus.available
          ? "يمكنك صرف وجبتك اليوم."
          : "تم صرف وجبة اليوم بالفعل."
      };
    }
    case "issueMealQr": {
      const r = issueQrToken(String(p.sessionToken || ""));
      return {
        qrPayload: r.token,
        expiresAt: new Date(r.expiresAt).toISOString(),
        ttlSeconds: CFG.QR_TTL_SECONDS
      };
    }
    case "cashierPreviewQr": {
      const r = previewQr(String(p.sessionToken || ""), String(p.qrPayload || ""));
      return {
        valid: r.valid,
        employee: {
          id: r.employee.id,
          name: r.employee.name,
          department: r.employee.department,
          photoDataUrl: r.employee.photoDataUrl || ""
        },
        cafeteriaName: r.cafeteriaName
      };
    }
    case "confirmMeal": {
      return confirmMeal(String(p.sessionToken || ""), String(p.qrPayload || ""));
    }
    case "logout": {
      // Sessions are stored in CacheService; removing the hashed key revokes this session.
      const raw = String(p.sessionToken || "");
      if (raw) cache_().remove(sessionKey_(raw));
      return { success: true };
    }
    case "adminLogin": {
      const r = adminLogin(String(p.username || ""), String(p.pin || ""));
      return { sessionToken: r.session, name: r.name, role: r.role };
    }
    case "getTreasuryReport": {
      return getTreasuryReport(
        String(p.sessionToken || ""),
        String(p.startDate || ""),
        String(p.endDate || ""),
        String(p.cafeteriaId || "")
      );
    }
    case "hrListEmployees":
      return hrListEmployees(String(p.sessionToken || ""));
    case "hrImportEmployees":
      return hrImportEmployees(String(p.sessionToken || ""), Array.isArray(p.items) ? p.items : []);
    case "hrUploadPhoto":
      return hrUploadPhoto(
        String(p.sessionToken || ""),
        String(p.employeeId || ""),
        String(p.dataUrl || ""),
        String(p.fileName || "employee-photo")
      );
    case "hrRemovePhoto":
      return hrRemovePhoto(String(p.sessionToken || ""), String(p.employeeId || ""));
    case "adminSetPin":
      return adminSetPin(String(p.sessionToken || ""), String(p.employeeId || ""), String(p.pin || ""));
    case "hrListCashiers":
      return hrListCashiers(String(p.sessionToken || ""));
    case "hrSaveCashier":
      return hrSaveCashier(String(p.sessionToken || ""), p.data || {});
    case "hrListCafeterias":
      return hrListCafeterias(String(p.sessionToken || ""));
    case "hrSaveCafeteria":
      return hrSaveCafeteria(String(p.sessionToken || ""), p.data || {});
    case "hrListAdmins":
      return hrListAdmins(String(p.sessionToken || ""));
    case "hrSaveAdmin":
      return hrSaveAdmin(String(p.sessionToken || ""), p.data || {});
    default:
      throw new Error("طلب غير معروف: " + action);
  }
}
