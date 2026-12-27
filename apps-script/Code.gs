/**
 * ريحان رويال · استقبال الطلبات
 * ------------------------------------------------------------
 * السكريبت ده بيعمل تلات حاجات لما الموقع يبعت طلب:
 *   1. بيضيف صف جديد في شيت «الطلبات» جوه نفس ملف جوجل شيت.
 *   2. بيرفع صورة التحويل على Google Drive ويحط رابطها في الصف.
 *   3. بيبعت إيميل للمتجر فيه الطلب كامل.
 *
 * التركيب: شيت جوجل ← Extensions ← Apps Script ← الصق الكود ده ← Deploy.
 * الخطوات بالصور والتفصيل في ملف: دليل-جوجل-شيت.md (قسم «الطلبات على الموقع»).
 */

/** ⚠️ غيّر الإيميل ده لإيميل المتجر اللي هيوصله إشعار كل طلب. */
var STORE_EMAIL = 'yrizk770@gmail.com';

/** اسم التاب اللي الطلبات بتتسجل فيه. لو مش موجود، السكريبت بيعمله. */
var SHEET_NAME = 'الطلبات';

/** فولدر على Drive بيتحفظ فيه صور التحويل. لو مش موجود، السكريبت بيعمله. */
var PROOF_FOLDER = 'ريحان رويال · إثباتات التحويل';

/** سيبها فاضية لو السكريبت مربوط بنفس ملف الشيت. */
var SPREADSHEET_ID = '';

var HEADERS = [
  'رقم الطلب',
  'التاريخ',
  'الاسم',
  'الموبايل',
  'المحافظة',
  'العنوان',
  'ملاحظات',
  'طريقة الدفع',
  'المنتجات',
  'طلبات خاصة',
  'الإجمالي',
  'صورة التحويل',
  'الحالة',
];

function doGet() {
  return jsonOut({ ok: true, service: 'rayhan-royal-orders' });
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '';
    if (!raw) return jsonOut({ ok: false, error: 'الطلب وصل فاضي.' });

    var body = JSON.parse(raw);
    var order = body || {};
    var customer = order.customer || {};

    var orderNumber = String(order.orderNumber || '').trim();
    var name = String(customer.name || '').trim();
    var phone = String(customer.phone || '').trim();

    if (!orderNumber || !name || !phone) {
      return jsonOut({ ok: false, error: 'الطلب ناقص بيانات (رقم الطلب أو الاسم أو الموبايل).' });
    }

    var lock = LockService.getScriptLock();
    lock.waitLock(20000);

    try {
      var sheet = getOrdersSheet();
      var proofUrl = saveProof(order.proof, orderNumber);

      var itemsText = (order.items || [])
        .map(function (item) {
          return item.name + ' (' + item.size + ') × ' + item.qty + ' = ' + item.price * item.qty;
        })
        .join(' | ');

      var customText = (order.customItems || [])
        .map(function (item) {
          return item.text + ' × ' + item.qty + ' (السعر بالتنسيق)';
        })
        .join(' | ');

      sheet.appendRow([
        orderNumber,
        new Date(),
        name,
        phone,
        customer.city || '',
        customer.address || '',
        customer.notes || '',
        order.payment || '',
        itemsText,
        customText,
        order.subtotal || 0,
        proofUrl,
        'جديد',
      ]);

      // الموبايل بيتكتب كنص عشان الصفر اللي في الأول ما يضيعش.
      sheet.getRange(sheet.getLastRow(), 4).setNumberFormat('@').setValue(phone);

      notifyStore(order, customer, orderNumber, itemsText, customText, proofUrl);

      return jsonOut({ ok: true, orderNumber: orderNumber });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function getOrdersSheet() {
  var book = SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error('مفيش ملف شيت مربوط بالسكريبت.');

  var sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = book.insertSheet(SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#F3EBDD');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 170);
    sheet.setColumnWidth(3, 160);
    sheet.setColumnWidth(6, 260);
    sheet.setColumnWidth(9, 320);
  }

  return sheet;
}

function saveProof(proof, orderNumber) {
  if (!proof || !proof.data) return '';
  try {
    var folders = DriveApp.getFoldersByName(PROOF_FOLDER);
    var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(PROOF_FOLDER);
    var bytes = Utilities.base64Decode(proof.data);
    var fileName = orderNumber + '-' + (proof.name || 'transfer.jpg');
    var blob = Utilities.newBlob(bytes, proof.type || 'image/jpeg', fileName);
    var file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return file.getUrl();
  } catch (err) {
    return 'الصورة ما اتحفظتش: ' + String(err);
  }
}

function notifyStore(order, customer, orderNumber, itemsText, customText, proofUrl) {
  if (!STORE_EMAIL) return;
  try {
    var lines = [];
    lines.push('طلب جديد من الموقع · ' + orderNumber);
    lines.push('');
    lines.push('الاسم: ' + customer.name);
    lines.push('الموبايل: ' + customer.phone);
    lines.push('المحافظة: ' + (customer.city || ''));
    lines.push('العنوان: ' + (customer.address || ''));
    if (customer.notes) lines.push('ملاحظات: ' + customer.notes);
    lines.push('');
    lines.push('المنتجات: ' + (itemsText || 'مفيش'));
    if (customText) lines.push('طلبات خاصة: ' + customText);
    lines.push('الإجمالي: ' + (order.subtotal || 0));
    lines.push('طريقة الدفع: ' + (order.payment || ''));
    lines.push('صورة التحويل: ' + (proofUrl || 'مفيش صورة'));
    lines.push('');
    lines.push('الطلب متسجل في شيت «' + SHEET_NAME + '».');

    MailApp.sendEmail({
      to: STORE_EMAIL,
      subject: 'طلب جديد · ' + orderNumber + ' · ' + customer.name,
      body: lines.join('\n'),
    });
  } catch (err) {
    // الإيميل مش هيوقف الطلب، الطلب متسجل في الشيت على أي حال.
  }
}

function jsonOut(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
