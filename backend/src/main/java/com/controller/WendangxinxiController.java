package com.controller;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Calendar;
import java.util.Map;
import java.util.HashMap;
import java.util.Iterator;
import java.util.Date;
import java.util.List;
import javax.servlet.http.HttpServletRequest;

import com.utils.ValidatorUtils;
import org.apache.commons.lang3.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.baomidou.mybatisplus.mapper.EntityWrapper;
import com.baomidou.mybatisplus.mapper.Wrapper;
import com.annotation.IgnoreAuth;

import com.entity.WendangxinxiEntity;
import com.entity.view.WendangxinxiView;
import com.entity.UserEntity;
import com.entity.WendanglishiEntity;
import com.service.UserService;
import com.service.WendanglishiService;

import com.service.WendangxinxiService;
import com.service.TokenService;
import com.utils.PageUtils;
import com.utils.R;
import com.utils.MD5Util;
import com.utils.MPUtil;
import com.utils.CommonUtil;


/**
 * 文档信息
 * 后端接口
 * @author 
 * @email 
 * @date 2021-04-02 14:39:25
 */
@RestController
@RequestMapping("/wendangxinxi")
public class WendangxinxiController {
    @Autowired
    private WendangxinxiService wendangxinxiService;
    @Autowired
    private UserService userService;
    @Autowired
    private WendanglishiService wendanglishiService;
    


    /**
     * 后端列表（访客可读：企业内知识公开浏览）
     */
    @IgnoreAuth
    @RequestMapping("/page")
    public R page(@RequestParam Map<String, Object> params,WendangxinxiEntity wendangxinxi,
		HttpServletRequest request){
        EntityWrapper<WendangxinxiEntity> ew = new EntityWrapper<WendangxinxiEntity>();
		PageUtils page = wendangxinxiService.queryPage(params, MPUtil.sort(MPUtil.between(MPUtil.likeOrEq(ew, wendangxinxi), params), params));

        return R.ok().put("data", page);
    }
    
    /**
     * 前端列表（访客可读）
     */
    @IgnoreAuth
    @RequestMapping("/list")
    public R list(@RequestParam Map<String, Object> params,WendangxinxiEntity wendangxinxi, HttpServletRequest request){
        EntityWrapper<WendangxinxiEntity> ew = new EntityWrapper<WendangxinxiEntity>();
		PageUtils page = wendangxinxiService.queryPage(params, MPUtil.sort(MPUtil.between(MPUtil.likeOrEq(ew, wendangxinxi), params), params));
        return R.ok().put("data", page);
    }

	/**
     * 列表（访客可读）
     */
    @IgnoreAuth
    @RequestMapping("/lists")
    public R list( WendangxinxiEntity wendangxinxi){
       	EntityWrapper<WendangxinxiEntity> ew = new EntityWrapper<WendangxinxiEntity>();
      	ew.allEq(MPUtil.allEQMapPre( wendangxinxi, "wendangxinxi")); 
        return R.ok().put("data", wendangxinxiService.selectListView(ew));
    }

	 /**
     * 查询（访客可读）
     */
    @IgnoreAuth
    @RequestMapping("/query")
    public R query(WendangxinxiEntity wendangxinxi){
        EntityWrapper< WendangxinxiEntity> ew = new EntityWrapper< WendangxinxiEntity>();
 		ew.allEq(MPUtil.allEQMapPre( wendangxinxi, "wendangxinxi")); 
		WendangxinxiView wendangxinxiView =  wendangxinxiService.selectView(ew);
		return R.ok("查询文档信息成功").put("data", wendangxinxiView);
    }
	
    /**
     * 后端详情（访客可读）
     */
    @IgnoreAuth
    @RequestMapping("/info/{id}")
    public R info(@PathVariable("id") Long id){
        WendangxinxiEntity wendangxinxi = wendangxinxiService.selectById(id);
        return R.ok().put("data", wendangxinxi);
    }

    /**
     * 前端详情（访客可读）
     */
    @IgnoreAuth
    @RequestMapping("/detail/{id}")
    public R detail(@PathVariable("id") Long id){
        WendangxinxiEntity wendangxinxi = wendangxinxiService.selectById(id);
        return R.ok().put("data", wendangxinxi);
    }
    



    /**
     * 后端保存
     */
    @RequestMapping("/save")
    public R save(@RequestBody WendangxinxiEntity wendangxinxi, HttpServletRequest request){
    	// ID 交由数据库自增（原模板用时间戳+随机数，导致新旧数据 ID 位数不一）
    	//ValidatorUtils.validateEntity(wendangxinxi);
        R ownerDeny = fillOwner(wendangxinxi, request);
        if (ownerDeny != null) return ownerDeny;
        wendangxinxiService.insert(wendangxinxi);
        return R.ok();
    }
    
    /**
     * 前端保存
     */
    @RequestMapping("/add")
    public R add(@RequestBody WendangxinxiEntity wendangxinxi, HttpServletRequest request){
    	// ID 交由数据库自增（同 save）
    	//ValidatorUtils.validateEntity(wendangxinxi);
        R ownerDeny = fillOwner(wendangxinxi, request);
        if (ownerDeny != null) return ownerDeny;
        wendangxinxiService.insert(wendangxinxi);
        return R.ok();
    }

    /**
     * 修改（员工仅能改自己创建的文档，管理员可治理全部）
     */
    @RequestMapping("/update")
    public R update(@RequestBody WendangxinxiEntity wendangxinxi, HttpServletRequest request){
        //ValidatorUtils.validateEntity(wendangxinxi);
        if (wendangxinxi.getId() == null) return R.error("缺少文档id");
        R deny = checkOwner(request, wendangxinxi.getId());
        if (deny != null) return deny;
        if (!isAdmin(request)) {
            // 员工不得篡改归属：归属保持原创建人
            wendangxinxi.setZuozhe(wendangxinxiService.selectById(wendangxinxi.getId()).getZuozhe());
        } else if (wendangxinxi.getZuozhe() == null || wendangxinxi.getZuozhe().trim().isEmpty()) {
            // 管理员未传归属时保持原创建人，避免归属被清空产生无主文档
            wendangxinxi.setZuozhe(wendangxinxiService.selectById(wendangxinxi.getId()).getZuozhe());
        } else {
            // 管理员可将文档归属转移给现有员工账号（治理动作，留痕由后台快照记录）；归属不变时不做转移校验
            String oldZ = wendangxinxiService.selectById(wendangxinxi.getId()).getZuozhe();
            String newZ = wendangxinxi.getZuozhe().trim();
            if (!newZ.equals(oldZ)) {
                UserEntity u = userService.selectOne(new EntityWrapper<UserEntity>().eq("username", newZ));
                if (u == null || !"员工".equals(u.getRole())) return R.error("归属仅可转移给现有员工账号");
            }
            wendangxinxi.setZuozhe(newZ);
        }
        wendangxinxiService.updateById(wendangxinxi);//全部更新
        return R.ok();
    }
    

    /**
     * 删除（员工仅能删自己创建的文档，管理员可治理全部）
     */
    @RequestMapping("/delete")
    public R delete(@RequestBody Long[] ids, HttpServletRequest request){
        for (Long id : ids) {
            R deny = checkOwner(request, id);
            if (deny != null) return deny;
        }
        wendangxinxiService.deleteBatchIds(Arrays.asList(ids));
        // 级联清理历史快照，避免留下孤儿版本
        wendanglishiService.delete(new EntityWrapper<WendanglishiEntity>().in("wendangid", Arrays.asList(ids)));
        return R.ok();
    }

    /** 当前登录用户名（拦截器注入 session） */
    private String currUser(HttpServletRequest request) {
        Object u = request.getSession().getAttribute("username");
        return u == null ? null : u.toString();
    }

    private boolean isAdmin(HttpServletRequest request) {
        return "管理员".equals(request.getSession().getAttribute("role"));
    }

    /** 新建时记录创建人：员工强制记本人；管理员建档必须指定现有员工为创建人（正文创作收口前台） */
    private R fillOwner(WendangxinxiEntity wendangxinxi, HttpServletRequest request) {
        if (!isAdmin(request)) {
            wendangxinxi.setZuozhe(currUser(request));
            return null;
        }
        String z = wendangxinxi.getZuozhe();
        if (z == null || z.trim().isEmpty()) {
            return R.error("管理员建档需指定创建员工，正文创作由员工在前台完成");
        }
        UserEntity u = userService.selectOne(new EntityWrapper<UserEntity>().eq("username", z.trim()));
        if (u == null || !"员工".equals(u.getRole())) {
            return R.error("创建人须为现有员工账号");
        }
        wendangxinxi.setZuozhe(z.trim());
        return null;
    }

    /** 归属校验：非管理员且非创建人 → 403 */
    private R checkOwner(HttpServletRequest request, Long id) {
        if (isAdmin(request)) return null;
        WendangxinxiEntity old = wendangxinxiService.selectById(id);
        if (old == null) return R.error("文档不存在");
        String me = currUser(request);
        if (me == null || !me.equals(old.getZuozhe())) {
            return R.error(403, "仅创建者可修改或删除该文档");
        }
        return null;
    }
    
    /**
     * 提醒接口
     */
	@RequestMapping("/remind/{columnName}/{type}")
	public R remindCount(@PathVariable("columnName") String columnName, HttpServletRequest request, 
						 @PathVariable("type") String type,@RequestParam Map<String, Object> map) {
		map.put("column", columnName);
		map.put("type", type);
		
		if(type.equals("2")) {
			SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd");
			Calendar c = Calendar.getInstance();
			Date remindStartDate = null;
			Date remindEndDate = null;
			if(map.get("remindstart")!=null) {
				Integer remindStart = Integer.parseInt(map.get("remindstart").toString());
				c.setTime(new Date()); 
				c.add(Calendar.DAY_OF_MONTH,remindStart);
				remindStartDate = c.getTime();
				map.put("remindstart", sdf.format(remindStartDate));
			}
			if(map.get("remindend")!=null) {
				Integer remindEnd = Integer.parseInt(map.get("remindend").toString());
				c.setTime(new Date());
				c.add(Calendar.DAY_OF_MONTH,remindEnd);
				remindEndDate = c.getTime();
				map.put("remindend", sdf.format(remindEndDate));
			}
		}
		
		Wrapper<WendangxinxiEntity> wrapper = new EntityWrapper<WendangxinxiEntity>();
		if(map.get("remindstart")!=null) {
			wrapper.ge(columnName, map.get("remindstart"));
		}
		if(map.get("remindend")!=null) {
			wrapper.le(columnName, map.get("remindend"));
		}


		int count = wendangxinxiService.selectCount(wrapper);
		return R.ok().put("count", count);
	}
	


}
