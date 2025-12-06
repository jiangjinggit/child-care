/**
 * 自动上传构建文件到阿里云OSS
 * 
 * 使用方法：
 * 1. 安装依赖: npm install ali-oss --save-dev
 * 2. 配置下面的OSS信息
 * 3. 运行: node upload-to-oss.js
 */

const OSS = require('ali-oss');
const path = require('path');
const fs = require('fs');

// ========== 配置区域 ==========
const OSS_CONFIG = {
  region: 'oss-cn-hangzhou', // 修改为你的OSS地域，如: oss-cn-beijing, oss-cn-shanghai
  accessKeyId: process.env.OSS_ACCESS_KEY_ID || '你的AccessKeyId',
  accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET || '你的AccessKeySecret',
  bucket: process.env.OSS_BUCKET || '你的bucket名称'
};

const DIST_DIR = path.join(__dirname, 'dist');

// ========== 上传函数 ==========
async function uploadFile(client, filePath, objectName) {
  try {
    await client.put(objectName, filePath);
    console.log(`✅ 上传成功: ${objectName}`);
    return true;
  } catch (error) {
    console.error(`❌ 上传失败: ${objectName}`, error.message);
    return false;
  }
}

async function uploadDirectory(dir, baseDir = '') {
  const client = new OSS(OSS_CONFIG);
  const files = fs.readdirSync(dir);
  let successCount = 0;
  let failCount = 0;

  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      // 递归上传子目录
      const subDir = path.join(baseDir, file);
      const result = await uploadDirectory(filePath, subDir);
      successCount += result.success;
      failCount += result.fail;
    } else {
      // 上传文件
      const objectName = path.join(baseDir, file).replace(/\\/g, '/');
      const success = await uploadFile(client, filePath, objectName);
      if (success) {
        successCount++;
      } else {
        failCount++;
      }
    }
  }

  return { success: successCount, fail: failCount };
}

// ========== 主函数 ==========
async function main() {
  console.log('🚀 开始上传文件到OSS...\n');

  // 检查dist目录
  if (!fs.existsSync(DIST_DIR)) {
    console.error('❌ 错误: 未找到 dist 目录，请先运行 npm run build');
    process.exit(1);
  }

  // 检查配置
  if (OSS_CONFIG.accessKeyId.includes('你的') || 
      OSS_CONFIG.accessKeySecret.includes('你的') || 
      OSS_CONFIG.bucket.includes('你的')) {
    console.error('❌ 错误: 请先配置OSS信息！');
    console.log('\n配置方式：');
    console.log('1. 修改 upload-to-oss.js 文件中的 OSS_CONFIG');
    console.log('2. 或设置环境变量:');
    console.log('   export OSS_ACCESS_KEY_ID=你的AccessKeyId');
    console.log('   export OSS_ACCESS_KEY_SECRET=你的AccessKeySecret');
    console.log('   export OSS_BUCKET=你的bucket名称');
    process.exit(1);
  }

  try {
    const result = await uploadDirectory(DIST_DIR);
    console.log('\n📊 上传统计:');
    console.log(`✅ 成功: ${result.success} 个文件`);
    console.log(`❌ 失败: ${result.fail} 个文件`);
    
    if (result.fail === 0) {
      console.log('\n🎉 所有文件上传完成！');
      console.log(`\n访问地址: http://${OSS_CONFIG.bucket}.${OSS_CONFIG.region}.aliyuncs.com`);
    } else {
      console.log('\n⚠️  部分文件上传失败，请检查错误信息');
      process.exit(1);
    }
  } catch (error) {
    console.error('\n❌ 上传过程出错:', error.message);
    process.exit(1);
  }
}

// 运行
main();

