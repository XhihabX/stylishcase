<?php
echo '<h2>PHP Extension Check</h2>';
echo 'PHP Version: ' . phpversion() . '<br>';
echo 'PDO loaded: ' . (extension_loaded('pdo') ? '<b style="color:green">YES</b>' : '<b style="color:red">NO</b>') . '<br>';
echo 'pdo_mysql loaded: ' . (extension_loaded('pdo_mysql') ? '<b style="color:green">YES</b>' : '<b style="color:red">NO</b>') . '<br>';
echo 'mysqli loaded: ' . (extension_loaded('mysqli') ? '<b style="color:green">YES</b>' : '<b style="color:red">NO</b>') . '<br>';
echo '<br>PHP Binary: ' . PHP_BINARY . '<br>';
echo 'PHP SAPI: ' . php_sapi_name() . '<br>';
echo '<br><b>All loaded extensions:</b><br>';
echo implode(', ', get_loaded_extensions());
