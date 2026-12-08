export function isoParaBR(dataISO) {
  if (!dataISO) return '';

  const partes = dataISO.split('-');
  if (partes.length !== 3) return dataISO; // não está em ISO, devolve como veio

  const [ano, mes, dia] = partes;
  return `${dia}/${mes}/${ano}`;
}


export function brParaISO(dataBR) {
  const partes = (dataBR || '').trim().split('/');
  if (partes.length !== 3) return null;

  const [dia, mes, ano] = partes;

  if (
    dia.length !== 2 ||
    mes.length !== 2 ||
    ano.length !== 4 ||
    isNaN(Number(dia)) ||
    isNaN(Number(mes)) ||
    isNaN(Number(ano))
  ) {
    return null;
  }

  return `${ano}-${mes}-${dia}`;
}


export function aplicarMascaraData(texto) {
  const somenteNumeros = texto.replace(/\D/g, '').slice(0, 8);

  if (somenteNumeros.length > 4) {
    return `${somenteNumeros.slice(0, 2)}/${somenteNumeros.slice(2, 4)}/${somenteNumeros.slice(4)}`;
  }

  if (somenteNumeros.length > 2) {
    return `${somenteNumeros.slice(0, 2)}/${somenteNumeros.slice(2)}`;
  }

  return somenteNumeros;
}

export function calcularIdade(dataNascimento) {
  if (!dataNascimento) return null;

  const nascimento = new Date(dataNascimento);
  if (isNaN(nascimento.getTime())) return null;

  const hoje = new Date();
  let idade = hoje.getFullYear() - nascimento.getFullYear();
  const aindaNaoFezAniversario =
    hoje.getMonth() < nascimento.getMonth() ||
    (hoje.getMonth() === nascimento.getMonth() && hoje.getDate() < nascimento.getDate());

  if (aindaNaoFezAniversario) idade -= 1;

  return idade;
}