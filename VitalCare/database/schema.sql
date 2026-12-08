CREATE DATABASE IF NOT EXISTS monitoramento_saude;
USE monitoramento_saude;

CREATE TABLE Responsavel (
    id_responsavel INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL,
    telefone VARCHAR(20),
    tipo VARCHAR(30) NOT NULL,
    data_nascimento DATE
);

CREATE TABLE Dependente (
    id_dependente INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    data_nascimento DATE,
    telefone VARCHAR(20),
    endereco VARCHAR(150)
);

CREATE TABLE Responsavel_Dependente (
    id_responsavel INT,
    id_dependente INT,
    tipo_vinculo VARCHAR(30) NOT NULL DEFAULT 'Outro',

    PRIMARY KEY (id_responsavel, id_dependente),

    FOREIGN KEY (id_responsavel)
    REFERENCES Responsavel(id_responsavel)
    ON DELETE CASCADE,

    FOREIGN KEY (id_dependente)
    REFERENCES Dependente(id_dependente)
    ON DELETE CASCADE
);

CREATE TABLE Condicao_Medica (
    id_condicao INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL
);

CREATE TABLE Dependente_Condicao (
    id_dependente INT,
    id_condicao INT,

    PRIMARY KEY (id_dependente, id_condicao),

    FOREIGN KEY (id_dependente)
    REFERENCES Dependente(id_dependente)
    ON DELETE CASCADE,

    FOREIGN KEY (id_condicao)
    REFERENCES Condicao_Medica(id_condicao)
    ON DELETE CASCADE
);

CREATE TABLE Relogio_Inteligente (
    id_relogio INT AUTO_INCREMENT PRIMARY KEY,
    marca VARCHAR(50),
    modelo VARCHAR(50),
    id_dependente INT NOT NULL,

    FOREIGN KEY (id_dependente)
    REFERENCES Dependente(id_dependente)
    ON DELETE CASCADE
);

CREATE TABLE Tipo_Medicao (
    id_tipo_medicao INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(50) NOT NULL,
    unidade VARCHAR(20)
);

CREATE TABLE Valor_Referencia (
    id_referencia INT AUTO_INCREMENT PRIMARY KEY,
    minimo DECIMAL(10,2),
    maximo DECIMAL(10,2),
    id_tipo_medicao INT UNIQUE,

    FOREIGN KEY (id_tipo_medicao)
    REFERENCES Tipo_Medicao(id_tipo_medicao)
);

CREATE TABLE Dados_Saude (
    id_dados INT AUTO_INCREMENT PRIMARY KEY,
    valor DECIMAL(10,2) NOT NULL,
    valor_secundario DECIMAL(10,2) NULL,
    data_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    id_dependente INT NOT NULL,
    id_relogio INT NULL,
    id_tipo_medicao INT NOT NULL,

    FOREIGN KEY (id_dependente)
    REFERENCES Dependente(id_dependente)
    ON DELETE CASCADE,

    FOREIGN KEY (id_relogio)
    REFERENCES Relogio_Inteligente(id_relogio)
    ON DELETE CASCADE,

    FOREIGN KEY (id_tipo_medicao)
    REFERENCES Tipo_Medicao(id_tipo_medicao)
);

CREATE TABLE Notificacao (
    id_notificacao INT AUTO_INCREMENT PRIMARY KEY,
    descricao VARCHAR(255) NOT NULL,
    tipo VARCHAR(20) NOT NULL DEFAULT 'ALERTA',
    data_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    id_dados INT NULL,
    id_dependente INT NULL,

    FOREIGN KEY (id_dados)
    REFERENCES Dados_Saude(id_dados)
    ON DELETE CASCADE,

    FOREIGN KEY (id_dependente)
    REFERENCES Dependente(id_dependente)
    ON DELETE CASCADE
);

CREATE TABLE Responsavel_Notificacao (
    id_responsavel INT,
    id_notificacao INT,
    status VARCHAR(20) NOT NULL CHECK (
        status IN ('Pendente', 'Lida')
    ),

    PRIMARY KEY (id_responsavel, id_notificacao),

    FOREIGN KEY (id_responsavel)
    REFERENCES Responsavel(id_responsavel)
    ON DELETE CASCADE,

    FOREIGN KEY (id_notificacao)
    REFERENCES Notificacao(id_notificacao)
    ON DELETE CASCADE
);

CREATE TABLE Resumo_Diario (
    id_resumo INT AUTO_INCREMENT PRIMARY KEY,
    data DATE NOT NULL,
    media DECIMAL(10,2) NOT NULL,
    minimo DECIMAL(10,2) NOT NULL,
    maximo DECIMAL(10,2) NOT NULL,
    id_dependente INT NOT NULL,
    id_tipo_medicao INT NOT NULL,

    FOREIGN KEY (id_dependente)
    REFERENCES Dependente(id_dependente)
    ON DELETE CASCADE,

    FOREIGN KEY (id_tipo_medicao)
    REFERENCES Tipo_Medicao(id_tipo_medicao)
);

CREATE INDEX idx_dados_dependente_data ON Dados_Saude(id_dependente, data_hora);
CREATE INDEX idx_dados_tipo_data ON Dados_Saude(id_tipo_medicao, data_hora);
CREATE INDEX idx_relogio_dependente ON Relogio_Inteligente(id_dependente);
CREATE INDEX idx_resumo_data ON Resumo_Diario(data);
CREATE INDEX idx_resumo_dependente ON Resumo_Diario(id_dependente);

CREATE VIEW vw_media_medicoes AS
SELECT
    id_dependente,
    id_tipo_medicao,
    AVG(valor) AS media_valor
FROM Dados_Saude
GROUP BY
    id_dependente,
    id_tipo_medicao;

DELIMITER //

CREATE PROCEDURE GerarResumoDiario()
BEGIN
    INSERT INTO Resumo_Diario (
        data,
        media,
        minimo,
        maximo,
        id_dependente,
        id_tipo_medicao
    )
    SELECT
        DATE(data_hora),
        AVG(valor),
        MIN(valor),
        MAX(valor),
        id_dependente,
        id_tipo_medicao
    FROM Dados_Saude
    GROUP BY
        DATE(data_hora),
        id_dependente,
        id_tipo_medicao;
END //

DELIMITER ;

-- Tipos de medição iniciais
INSERT INTO Tipo_Medicao (nome, unidade) VALUES
('Frequência Cardíaca', 'bpm'),
('Saturação O2', '%'),
('Nível Estresse', '0-100'),
('Passos Hoje', 'passos'),
('Pressão Arterial', 'mmHg');
