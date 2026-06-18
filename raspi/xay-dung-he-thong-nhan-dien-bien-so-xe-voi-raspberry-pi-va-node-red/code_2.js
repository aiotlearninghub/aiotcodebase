var carPlate = "61CP--";
var carModel = "toyota_yaris";

// Nếu không tìm thấy biển số hoặc mẫu xe trong ảnh
if(msg.payload.results.length === 0){
  msg.payload=0;
  global.set("garageOpen","0");
}
// Nếu biển số và mẫu xe khớp với dữ liệu lưu trữ
else if(msg.payload.results[0].plate==carPlate && msg.payload.results[0].vehicle.make_model[0].name==carModel){
  msg.payload=1;
  global.set("garageOpen","1");
}
// Nếu không khớp (xe lạ)
else {
  msg.payload=0;
  global.set("garageOpen","0");
}

return msg;