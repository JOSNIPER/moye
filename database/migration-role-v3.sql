-- 墨页 v3 角色权限迁移（企业内三角色：访客匿名只读 / 员工前台创作 / 管理员后台治理）
-- 用法：mysql -uroot -p123456 springbootpkh49 < migration-role-v3.sql
USE springbootpkh49;

-- 1) 文档归属：员工仅维护自建文档
ALTER TABLE wendangxinxi ADD COLUMN zuozhe varchar(64) DEFAULT NULL COMMENT '创建人账号' AFTER fujian;
UPDATE wendangxinxi SET zuozhe = 'admin' WHERE zuozhe IS NULL OR zuozhe = '';
UPDATE wendangxinxi SET zuozhe = 'zhangsan' WHERE id = 14;

-- 2) 口令加盐哈希入库：SHA-256(口令:用户名)；明文不再落库
--    admin/123、zhangsan/123456、lisi/123456
DELETE FROM users;
INSERT INTO users (id, username, password, role, addtime) VALUES
 (1, 'admin',    '3cff5a122f348607918ae60deee8b3ba0a82b15c9e48dbee3ed29ce30673184b', '管理员', '2021-04-02 06:39:35'),
 (2, 'zhangsan', '81f2974c1646bcee15622be1b2135496f981a48e0daceac17463217c0c390ec0', '员工',   '2026-12-11 00:00:00'),
 (3, 'lisi',     'a1b15cb62009095031a80ce6d7c95ef440c2692a63c31d66532b28ce781e4cad', '员工',   '2026-12-11 00:00:00');

-- 3) 旧 token 全部失效（旧 token 角色为管理员，必须强制重新登录）
DELETE FROM token;