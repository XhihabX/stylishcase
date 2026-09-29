const fs = require('fs');
const path = require('path');

function walk(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        const dirPath = path.join(dir, f);
        if (fs.statSync(dirPath).isDirectory()) {
            walk(dirPath, callback);
        } else if (dirPath.endsWith('.ts') || dirPath.endsWith('.tsx')) {
            callback(dirPath);
        }
    });
}

function processFiles() {
    const dirs = ['app', 'components', 'lib'];
    dirs.forEach(d => {
        if (fs.existsSync(d)) {
            walk(d, (filePath) => {
                const original = fs.readFileSync(filePath, 'utf8');
                let modified = original.replace(/(["'])\/admin\//g, '$1/adminportal/superadmin/');
                modified = modified.replace(/(["'])\/admin(["'])/g, '$1/adminportal/superadmin$2');
                if (original !== modified) {
                    fs.writeFileSync(filePath, modified, 'utf8');
                    console.log(`Updated ${filePath}`);
                }
            });
        }
    });
}

processFiles();
