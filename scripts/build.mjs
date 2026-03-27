// scripts/build.mjs
import { readdir, readFile, writeFile, stat, unlink } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';

const TARGET_EXTENSIONS = ['.md'];
const OUTPUT_EXTENSION = '_MD.ts';

/**
 * 递归遍历目录，获取所有匹配扩展名的文件路径
 */
async function getAllFiles(dirPath) {
    const results = [];
    const items = await readdir(dirPath, { withFileTypes: true });

    for (const item of items) {
        const fullPath = join(dirPath, item.name);
        if (item.isDirectory()) {
            const subFiles = await getAllFiles(fullPath);
            results.push(...subFiles);
        } else if (TARGET_EXTENSIONS.includes(extname(item.name))) {
            results.push(fullPath);
        }
    }

    return results;
}

/**
 * 递归查找所有 _MD.ts 文件
 */
async function getAllGeneratedFiles(dirPath) {
    const results = [];
    const items = await readdir(dirPath, { withFileTypes: true });

    for (const item of items) {
        const fullPath = join(dirPath, item.name);
        if (item.isDirectory()) {
            const subFiles = await getAllGeneratedFiles(fullPath);
            results.push(...subFiles);
        } else if (item.name.endsWith(OUTPUT_EXTENSION)) {
            results.push(fullPath);
        }
    }

    return results;
}

/**
 * 删除所有 _MD.ts 文件
 */
async function cleanGeneratedFiles(inputDir, shouldClean) {
    if (!shouldClean) {
        return;
    }

    console.log(`🗑️ Cleaning existing "${OUTPUT_EXTENSION}" files...`);
    const generatedFiles = await getAllGeneratedFiles(inputDir);

    let deletedCount = 0;
    for (const filePath of generatedFiles) {
        try {
            await unlink(filePath);
            // console.log(`🗑️ Deleted: ${filePath}`);
            deletedCount++;
        } catch (err) {
            console.error(`❌ Failed to delete: ${filePath}`, err);
        }
    }

    if (deletedCount > 0) {
        console.log(`✅ Removed ${deletedCount} existing "${OUTPUT_EXTENSION}" files`);
    } else {
        console.log(`✅ No "${OUTPUT_EXTENSION}" files found to remove`);
    }
}

/**
 * 将 Markdown 内容转义并包装成 TS 默认导出
 */
function mdToTsContent(mdContent) {
    // 转义反引号、插值符号和反斜杠，防止模板字符串语法错误
    const escaped = mdContent
        .replace(/\\/g, '\\\\')     // 转义反斜杠
        .replace(/`/g, '\\`')       // 转义反引号
        .replace(/\$\{/g, '\\${');  // 转义模板插值

    return `export default \`${escaped}\`;\n`;
}

/**
 * 主函数
 */
async function convertMdToTs(inputDir, shouldClean = false) {
    // 先清理旧文件
    await cleanGeneratedFiles(inputDir, shouldClean);

    console.log(`🔍 Scan Directory: ${inputDir}`);
    const mdFiles = await getAllFiles(inputDir);

    if (mdFiles.length === 0) {
        console.log('⚠️ No ".md" files found');
        return;
    }

    console.log(`✅ Found ${mdFiles.length} ".md" files`);

    for (const mdPath of mdFiles) {
        try {
            const mdContent = await readFile(mdPath, 'utf8');
            const tsContent = mdToTsContent(mdContent);

            // 输出路径：原文件路径 + .ts（例如 README.md → README_MD.ts）
            const tsPath = mdPath.replace(/\.md$/, OUTPUT_EXTENSION);

            await writeFile(tsPath, tsContent, 'utf8');
            // console.log(`📝 Generated: ${tsPath}`);
        } catch (err) {
            console.error(`❌ Failed to process the file: ${mdPath}`, err);
        }
    }

    console.log(`🎉 All "${TARGET_EXTENSIONS.join(', ')}" files conversions done`);
}

// ======================
// 执行入口
// ======================

// 解析命令行参数
let INPUT_DIR = './src'; // 默认扫描 ./src 目录
let CLEAN_BEFORE = false; // 默认不清除旧文件

for (let i = 2; i < process.argv.length; i++) {
    const arg = process.argv[i];

    if (arg.startsWith('--clean')) {
        CLEAN_BEFORE = true;
    } else if (arg.startsWith('--dir=')) {
        INPUT_DIR = arg.substring(6); // 移除 '--dir=' 前缀
    } else if (arg.startsWith('-d=')) {
        INPUT_DIR = arg.substring(3); // 移除 '-d=' 前缀
    } else if (!arg.startsWith('-')) {
        // 位置参数
        INPUT_DIR = arg;
    }
}

if (!process.argv.slice(2).length) {
    console.log('📌 Usage: node ./scripts/build.mjs [options] [dir_path]');
    console.log('   Options:');
    console.log('     --clean          Clean existing _MD.ts files before generation');
    console.log('     --dir=<path>     Specify input directory (alternative to positional argument)');
    console.log('     -d=<path>        Short form of --dir');
    console.log('   Examples:');
    console.log('     node ./scripts/build.mjs ./src');
    console.log('     node ./scripts/build.mjs --clean ./docs');
    console.log('     node ./scripts/build.mjs --dir=./content --clean');
    console.log('     node ./scripts/build.mjs -d=./src --clean');
}

convertMdToTs(INPUT_DIR, CLEAN_BEFORE).catch(console.error);