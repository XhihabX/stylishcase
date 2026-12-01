<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use ZipArchive;

class BackupDailyCommand extends Command
{
    protected $signature = 'backup:run-daily';
    protected $description = 'Generate daily compressed database and file uploads backup archive.';

    public function handle(): int
    {
        $this->info('Starting automated daily backup process...');

        $timestamp = date('Ymd_His');
        $backupDir = storage_path('app/backups');

        if (!File::exists($backupDir)) {
            File::makeDirectory($backupDir, 0755, true);
        }

        $sqlFile = $backupDir . "/db_dump_{$timestamp}.sql";
        $zipFile = $backupDir . "/stylishcase_backup_{$timestamp}.zip";

        // 1. Export Database Schema & Data
        try {
            $tables = DB::select('SHOW TABLES');
            $dbName = config('database.connections.mysql.database');
            $tableKey = "Tables_in_{$dbName}";

            $dumpContent = "-- Stylish Case BD Database Dump\n-- Generated: " . date('Y-m-d H:i:s') . "\n\n";

            foreach ($tables as $tableObj) {
                if (!isset($tableObj->$tableKey)) continue;
                $tableName = $tableObj->$tableKey;

                // Structure
                $createTable = DB::select("SHOW CREATE TABLE `{$tableName}`");
                $createSql = $createTable[0]->{'Create Table'} ?? '';
                $dumpContent .= "DROP TABLE IF EXISTS `{$tableName}`;\n{$createSql};\n\n";

                // Data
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

        // 2. Create Compressed ZIP Archive (SQL + Uploaded Assets)
        $zip = new ZipArchive();
        if ($zip->open($zipFile, ZipArchive::CREATE | ZipArchive::OVERWRITE) === true) {
            if (File::exists($sqlFile)) {
                $zip->addFile($sqlFile, 'database.sql');
            }

            // Include uploaded media assets from storage/app/public
            $publicUploads = storage_path('app/public');
            if (File::exists($publicUploads)) {
                $files = new \RecursiveIteratorIterator(
                    new \RecursiveDirectoryIterator($publicUploads),
                    \RecursiveIteratorIterator::LEAVES_ONLY
                );

                foreach ($files as $file) {
                    if (!$file->isDir()) {
                        $filePath = $file->getRealPath();
                        $relativePath = 'uploads/' . substr($filePath, strlen($publicUploads) + 1);
                        $zip->addFile($filePath, $relativePath);
                    }
                }
            }

            $zip->close();
            $this->info("Created backup zip archive: {$zipFile}");

            // Clean up temporary uncompressed SQL file
            if (File::exists($sqlFile)) {
                File::delete($sqlFile);
            }
        } else {
            $this->error("Failed to create ZIP archive: {$zipFile}");
        }

        // 3. Purge Backups Older Than 30 Days
        $allBackups = File::files($backupDir);
        $thirtyDaysAgo = time() - (30 * 86400);

        foreach ($allBackups as $file) {
            if ($file->getMTime() < $thirtyDaysAgo && $file->getExtension() === 'zip') {
                File::delete($file->getRealPath());
                $this->info("Purged old backup: " . $file->getFilename());
            }
        }

        $this->info('Daily backup completed successfully.');
        return 0;
    }
}
