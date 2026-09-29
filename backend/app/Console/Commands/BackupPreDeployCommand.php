<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use ZipArchive;

class BackupPreDeployCommand extends Command
{
    protected $signature = 'backup:pre-deploy';
    protected $description = 'Generate an immediate pre-deployment backup snapshot of database and code before applying production updates.';

    public function handle(): int
    {
        $this->info('Starting Pre-Deployment Backup Snapshot...');

        $timestamp = date('Ymd_His');
        $backupDir = storage_path('app/pre-deploy-backups');

        if (!File::exists($backupDir)) {
            File::makeDirectory($backupDir, 0755, true);
        }

        $sqlFile = $backupDir . "/pre_deploy_db_{$timestamp}.sql";
        $zipFile = $backupDir . "/pre_deploy_snapshot_{$timestamp}.zip";

        // 1. Export Full Database Dump
        try {
            $tables = DB::select('SHOW TABLES');
            $dbName = config('database.connections.mysql.database');
            $tableKey = "Tables_in_{$dbName}";

            $dumpContent = "-- Pre-Deployment Database Snapshot\n-- Generated: " . date('Y-m-d H:i:s') . "\n\n";

            foreach ($tables as $tableObj) {
                if (!isset($tableObj->$tableKey)) continue;
                $tableName = $tableObj->$tableKey;

                $createTable = DB::select("SHOW CREATE TABLE `{$tableName}`");
                $createSql = $createTable[0]->{'Create Table'} ?? '';
                $dumpContent .= "DROP TABLE IF EXISTS `{$tableName}`;\n{$createSql};\n\n";

                $rows = DB::table($tableName)->get();
                foreach ($rows as $row) {
                    $rowArray = (array) $row;
                    $cols = implode('`, `', array_keys($rowArray));
                    $vals = array_map(function ($v) {
                        if (is_null($v)) return 'NULL';
                        return "'" . addslashes((string) $v) . "'";
                    }, array_values($rowArray));

                    $valsStr = implode(', ', $vals);
                    $dumpContent .= "INSERT INTO `{$tableName}` (`{$cols}`) VALUES ({$valsStr});\n";
                }
                $dumpContent .= "\n";
            }

            File::put($sqlFile, $dumpContent);
            $this->info("Database dumped: {$sqlFile}");
        } catch (\Throwable $e) {
            $this->error("Database dump failed: " . $e->getMessage());
        }

        // 2. Package Codebase & Dump into Pre-Deploy ZIP Snapshot
        $zip = new ZipArchive();
        if ($zip->open($zipFile, ZipArchive::CREATE | ZipArchive::OVERWRITE) === true) {
            if (File::exists($sqlFile)) {
                $zip->addFile($sqlFile, 'pre_deploy_database.sql');
            }

            $basePath = base_path();
            $foldersToInclude = ['app', 'bootstrap', 'config', 'database', 'public', 'routes'];

            foreach ($foldersToInclude as $folder) {
                $fullFolderPath = $basePath . '/' . $folder;
                if (File::exists($fullFolderPath)) {
                    $files = new \RecursiveIteratorIterator(
                        new \RecursiveDirectoryIterator($fullFolderPath),
                        \RecursiveIteratorIterator::LEAVES_ONLY
                    );

                    foreach ($files as $file) {
                        if (!$file->isDir()) {
                            $filePath = $file->getRealPath();
                            $relativePath = 'code/' . substr($filePath, strlen($basePath) + 1);
                            $zip->addFile($filePath, $relativePath);
                        }
                    }
                }
            }

            $zip->close();
            $this->info("Pre-deploy snapshot created: {$zipFile}");

            if (File::exists($sqlFile)) {
                File::delete($sqlFile);
            }
        } else {
            $this->error("Failed to create ZIP snapshot: {$zipFile}");
        }

        $this->info("Pre-deployment backup complete. Stored in: {$backupDir}");
        return 0;
    }
}
