#!/bin/bash
echo "configurando VSCode..."
echo --install-extension MS-CEINTL.vscode-language-pack-pt-BR
echo ""
echo "configurando git..."
git config --global user.name Gabriel.Alvarenga
git config --global user.email gabrielalvarenga380@yahoo.com
echo "Conferindo:"
echo ""
git config --list
echo ""
echo ""
echo "Lembre-se de ativar o Auto Save do VsCode!"
# para tornar este arquivo executável:
#   chmod a+x configSeuNome.sh
# para executar este arquivo:
#     ./configSeuNome.sh