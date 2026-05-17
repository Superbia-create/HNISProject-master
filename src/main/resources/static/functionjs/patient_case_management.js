var totalRecord,currentPage,queryUser;
var num = 1;
//1、页面初次加载
$(function(){
    to_page(1);
});
/*$(document).ready(function () {
    $.ajax({
        url: '/sys/getLoginUser',
        type: 'GET',
        success: function (res) {
            if (res.code === 200 || res.success) {
                var patientName = res.data?.patient?.patientName;
                if (patientName) {
                    $('#currentPatientName').text(patientName);
                    // 同时设置到 sessionStorage 以供查询使用
                    sessionStorage.setItem("patientName", patientName);
                } else {
                    $('#currentPatientName').text("未绑定病人");
                }
            } else {
                $('#currentPatientName').text("获取失败");
            }
        },
        error: function () {
            $('#currentPatientName').text("请求出错");
        }
    });

});*/

function selectByChoose() {
    to_page(1);
}

// 查看修改疾病库
$(document).on("click",".edit_btn",function disease_management() {
    var caseId = $(this).data("case-id");
    $.ajax({
        async : false,
        type : "get",
        contentType : "application/json;charset=UTF-8",
        url : "http://localhost:8080/case/getCaseAll/" + parseInt(caseId),
        success : function(result) {
            if (result.success) {
                window.iframeOpt = {
                    method : 'seem',
                    data : result.value
                }
                x_admin_show('查看处方详情',
                    'http://localhost:8080/case_table',
                    '700', '720');
            } else {
                layer.msg(result.message);
            }
        }
    });
});

// 查询第几页的信息（页面 与 条件）
function to_page(num) {
    var caseInfo = {
        "pageNum" : "" + num,
        "pageSize" : "10",
        "param" : {
            "patientName" : "" + $("#patientName").val(),
            "illnessDesc" : "" + $("#illnessDesc").val()
        }
    }
    // async: false,
    $.ajax({
        async : false,
        type : "post",
        contentType : "application/json;charset=UTF-8",
        url : "http://localhost:8080/case/getCaseList",
        data : JSON.stringify(caseInfo),
        success : function(result) {
            creat_medicine_table();
            build_page_info(result);
            build_page_nav(result);
        }
    });
}

//创建表
function creat_medicine_table(){
    $.ajax({
        url: '/sys/getLoginUser',
        type: 'GET',
        contentType: 'application/json',
        success: function (result) {
            if (result.success && result.value.patient) {
                const patientId = result.value.patient.patientId;
                const patientName = result.value.patient.patientName;

                // 拼接完整 patientName 格式，例如 "12-张三"
                const fullName = patientId + "-" + patientName;

                var pageRequest = {
                    pageNum: 1,
                    pageSize: 10,
                    param: {
                        patientName: fullName,
                        illnessDesc: ""
                    }
                };

                $.ajax({
                    url: '/case/getCaseList',
                    type: 'POST',
                    contentType: 'application/json',
                    data: JSON.stringify(pageRequest),
                    success: function (result) {
                        var caseList = result.value?.list || result.data?.list || [];
                        var tableHtml = '';
                        for (var i = 0; i < caseList.length; i++) {
                            var caseInfo = caseList[i];
                            var editBtn = '<button class="btn btn-primary btn-sm edit_btn" data-case-id="' + caseInfo.caseId + '"><span class="glyphicon glyphicon-pencil"></span>查看详情</button>';
                            var btnHtml = '<td>' + editBtn + '</td>';
                            tableHtml += '<tr>';
                            tableHtml += '<td>' + caseInfo.caseId + '</td>';
                            tableHtml += '<td>' + caseInfo.patientName.split('-')[1] + '</td>';
                            tableHtml += '<td>' + caseInfo.doctorName + '</td>';
                            tableHtml += '<td>' + caseInfo.illnessDesc + '</td>';
                            tableHtml += '<td>' + caseInfo.illnessTime + '</td>';
                            tableHtml += '<td>' + caseInfo.cureTime + '</td>';
                            tableHtml += '<td>' + caseInfo.cureCycle + '</td>';
                            tableHtml += '<td>' + caseInfo.medicineTotalPrice + '</td>';
                            tableHtml += btnHtml;
                            tableHtml += '</tr>';
                        }
                        $('#medicine_table').html(tableHtml);
                    }
                });
            } else {
                layer.msg("未绑定病人信息", { icon: 2 });
            }
        }
    });
}

//分页信息
function build_page_info(result) {
    $("#page_info_area").empty();
    $("#page_info_area").append("当前" + result.value.pageNum + "页，总共"
        + result.value.pages + "页,总共"+ result.value.total + "条");
    totalRecord = result.value.total;
    currentPage = result.value.pageNum;
}
//分页条，添加链接
function build_page_nav(result) {
    $("#page_nav_area").empty();
    //page_nav_area
    var ul = $("<ul></ul>").addClass("pagination");
    var firstPageLi = $("<li></li>").append($("<a></a>").append("首页").attr("href", "#"));
    var prePageLi = $("<li></li>").append($("<a></a>").append("&laquo;"));
    if (!result.value.hasPreviousPage) {
        firstPageLi.addClass("disabled");
        prePageLi.addClass("disabled")
    } else {
        firstPageLi.click(function() {
            to_page(1);
        });
        prePageLi.click(function() {
            to_page(result.value.pageNum - 1);
        });
    }
    var nextPageLi = $("<li></li>").append($("<a></a>").append("&raquo;"));
    var lastPageLi = $("<li></li>").append($("<a></a>").append("末页").attr("href", "#"));
    if (!result.value.hasNextPage) {
        nextPageLi.addClass("disabled");
        lastPageLi.addClass("disabled")
    } else {
        nextPageLi.click(function() {
            to_page(result.value.pageNum + 1);
        });
        lastPageLi.click(function() {
            to_page(result.value.pages);
        });
    }
    ul.append(firstPageLi).append(prePageLi);

    $.each(result.value.navigatepageNums, function(index,item) {
        var numLi = $("<li></li>").append($("<a></a>").append(item));
        if (result.value.pageNum == item) {
            numLi.addClass("active");
        }
        numLi.click(function() {
            to_page(item);
        });
        ul.append(numLi);
    });
    ul.append(nextPageLi).append(lastPageLi);
    var navEle = $("<nav></nav>").append(ul);
    navEle.appendTo("#page_nav_area");
}

function selectByChoosePatient() {
    // 获取查询条件
    var patientName = $('#patientName').val();
    var illnessDesc = $('#illnessDesc').val();

    // 构建查询参数
    var pageRequest = {
        pageNum: 1, // 假设当前页码为 1
        pageSize: 10, // 假设每页显示 10 条记录
        param: {
            patientName: patientName,
            illnessDesc: illnessDesc
        }
    };

    // 发送请求
    $.ajax({
        url: '/case/getCaseListByPatient',
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(pageRequest),
        success: function (result) {
            if (result.code === 200) {
                // 处理返回的病例列表数据
                var caseList = result.data.list;
                var tableHtml = '';
                for (var i = 0; i < caseList.length; i++) {
                    var caseInfo = caseList[i];
                    tableHtml += '<tr>';
                    tableHtml += '<td>' + caseInfo.caseId + '</td>';
                    tableHtml += '<td>' + caseInfo.patientName.split('-')[1] + '</td>';
                    tableHtml += '<td>' + caseInfo.doctorName + '</td>';
                    tableHtml += '<td>' + caseInfo.illnessDesc + '</td>';
                    tableHtml += '<td>' + caseInfo.illnessTime + '</td>';
                    tableHtml += '<td>' + caseInfo.cureTime + '</td>';
                    tableHtml += '<td>' + caseInfo.cureCycle + '</td>';
                    tableHtml += '<td>' + caseInfo.medicineTotalPrice + '</td>';
                    tableHtml += '<td>操作按钮</td>';
                    tableHtml += '</tr>';
                }
                $('#medicine_table').html(tableHtml);
            } else {
                layer.msg(result.message, {icon: 2});
            }
        },
        error: function () {
            layer.msg('请求失败，请稍后重试', {icon: 2});
        }
    });
}
/*function selectByChooseAll() {
    $.ajax({
        url: '/sys/getLoginUser',
        type: 'GET',
        contentType: 'application/json',
        success: function (result) {
            if (result.success && result.value.patient) {
                const patientId = result.value.patient.patientId;
                const patientName = result.value.patient.patientName;

                // 拼接完整 patientName 格式，例如 "12-张三"
                const fullName = patientId + "-" + patientName;

                var pageRequest = {
                    pageNum: 1,
                    pageSize: 10,
                    param: {
                        patientName: fullName,
                        illnessDesc: ""
                    }
                };

                $.ajax({
                    url: '/case/getCaseList',
                    type: 'POST',
                    contentType: 'application/json',
                    data: JSON.stringify(pageRequest),
                    success: function (result) {
                        var caseList = result.value?.list || result.data?.list || [];
                        var tableHtml = '';
                        for (var i = 0; i < caseList.length; i++) {
                            var caseInfo = caseList[i];
                            tableHtml += '<tr>';
                            tableHtml += '<td>' + caseInfo.caseId + '</td>';
                            tableHtml += '<td>' + caseInfo.patientName.split('-')[1] + '</td>';
                            tableHtml += '<td>' + caseInfo.doctorName + '</td>';
                            tableHtml += '<td>' + caseInfo.illnessDesc + '</td>';
                            tableHtml += '<td>' + caseInfo.illnessTime + '</td>';
                            tableHtml += '<td>' + caseInfo.cureTime + '</td>';
                            tableHtml += '<td>' + caseInfo.cureCycle + '</td>';
                            tableHtml += '<td>' + caseInfo.medicineTotalPrice + '</td>';
                            tableHtml += '<td>操作</td>';
                            tableHtml += '</tr>';
                        }
                        $('#medicine_table').html(tableHtml);
                    }
                });
            } else {
                layer.msg("未绑定病人信息", { icon: 2 });
            }
        }
    });
}*/

layui.use(['laydate','element', 'upload' ,'laypage','layer','form'], function(){
    $ = layui.jquery ,//jquery
        laydate = layui.laydate,//日期插件
        lement = layui.element(),//面包导航
        laypage = layui.laypage,//分页
        layer = layui.layer, //弹出层
        upload = layui.upload,
        form = layui.form();

    upload({
        url : 'http://localhost:8080/medi/importFile',
        ext : 'xls|xlsx',
        title : '批量导入',
        before : function(input) {
            // 返回的参数item，即为当前的input DOM对象
            console.log('文件上传中');
        },
        success : function(res) {
            console.log(res);
            debugger;
            layer.msg(res.value+"条数据上传成功！");
        }
    });

    //监听特定的自定义事件。你可以把它看作是一个ID选择器
    form.on('submit(queryData)', function(data) {
        each();
        return false;
    });

    var start = {
        min: laydate.now()
        ,max: '2099-06-16 23:59:59'
        ,istoday: false
        ,choose: function(datas){
            end.min = datas; //开始日选好后，重置结束日的最小日期
            end.start = datas //将结束日的初始值设定为开始日
        }
    };

    var end = {
        min: laydate.now()
        ,max: '2099-06-16 23:59:59'
        ,istoday: false
        ,choose: function(datas){
            start.max = datas; //结束日选好后，重置开始日的最大日期
        }
    };

});

//批量删除提交
function delAll () {
    layer.confirm('确认要删除吗？',function(index){
        //捉到所有被选中的，发异步进行删除
        layer.msg('删除成功', {icon: 1});
    });
}
/*用户-添加*/
function user_management_add(title,url,w,h){
    window.iframeOpt = {
        method: 'save'
    }
    x_admin_show(title,url,w,h);
}
/*用户-查看*/
function user_management_show(title,url,id,w,h){
    x_admin_show(title,url,w,h);
}

/*用户-停用*/
function member_stop(obj,id){
    layer.confirm('确认要停用吗？',function(index){
        //发异步把用户状态进行更改
        $(obj).parents("tr").find(".td-manage").prepend('<a style="text-decoration:none" onClick="member_start(this,id)" href="javascript:;" title="启用"><i class="layui-icon">&#xe62f;</i></a>');
        $(obj).parents("tr").find(".td-status").html('<span class="layui-btn layui-btn-disabled layui-btn-mini">已停用</span>');
        $(obj).remove();
        layer.msg('已停用!',{icon: 5,time:1000});
    });
}

/*用户-启用*/
function member_start(obj,id){
    layer.confirm('确认要启用吗？',function(index){
        //发异步把用户状态进行更改
        $(obj).parents("tr").find(".td-manage").prepend('<a style="text-decoration:none" onClick="member_stop(this,id)" href="javascript:;" title="停用"><i class="layui-icon">&#xe601;</i></a>');
        $(obj).parents("tr").find(".td-status").html('<span class="layui-btn layui-btn-normal layui-btn-mini">已启用</span>');
        $(obj).remove();
        layer.msg('已启用!',{icon: 6,time:1000});
    });
}
// 用户-编辑
function user_management_edit (title,url,id,w,h) {
    x_admin_show(title,url,w,h);
}
/*密码-修改*/
function user_management_password(title,url,id,w,h){
    x_admin_show(title,url,w,h);
}
/*用户-删除*/
function member_del(obj,id){
    layer.confirm('确认要删除吗？',function(index){
        //发异步删除数据
        $(obj).parents("tr").remove();
        layer.msg('已删除!',{icon:1,time:1000});
    });
}