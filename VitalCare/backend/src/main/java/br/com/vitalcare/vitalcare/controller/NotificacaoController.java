package br.com.vitalcare.vitalcare.controller;

import br.com.vitalcare.vitalcare.entity.Responsavel;
import br.com.vitalcare.vitalcare.repository.ResponsavelNotificacaoRepository;
import br.com.vitalcare.vitalcare.repository.ResponsavelNotificacaoRepository.NotificacaoLinha;
import br.com.vitalcare.vitalcare.repository.ResponsavelRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/notificacoes")
@CrossOrigin(origins = "*")
public class NotificacaoController {

    @Autowired private ResponsavelNotificacaoRepository repository;
    @Autowired private ResponsavelRepository responsavelRepository;


    @GetMapping
    public ResponseEntity<?> listar(Authentication authentication) {
        Responsavel r = logado(authentication);
        if (r == null) return ResponseEntity.status(401).body(Map.of("mensagem", "Usuário não encontrado."));

        List<Map<String, Object>> lista = repository.listarDoResponsavel(r.getIdResponsavel())
                .stream().map(NotificacaoController::paraMapa).toList();
        return ResponseEntity.ok(lista);
    }

    @PutMapping("/{id}/lida")
    public ResponseEntity<?> marcarLida(@PathVariable Integer id, Authentication authentication) {
        Responsavel r = logado(authentication);
        if (r == null) return ResponseEntity.status(401).body(Map.of("mensagem", "Usuário não encontrado."));
        repository.marcarLida(r.getIdResponsavel(), id);
        return ResponseEntity.ok(Map.of("mensagem", "ok"));
    }

    @PutMapping("/lidas")
    public ResponseEntity<?> marcarTodasLidas(Authentication authentication) {
        Responsavel r = logado(authentication);
        if (r == null) return ResponseEntity.status(401).body(Map.of("mensagem", "Usuário não encontrado."));
        repository.marcarTodasLidas(r.getIdResponsavel());
        return ResponseEntity.ok(Map.of("mensagem", "ok"));
    }

    private Responsavel logado(Authentication authentication) {
        return responsavelRepository.findByEmail(authentication.getName()).orElse(null);
    }

    // A descrição é salva como "Título: detalhe"; o app mostra título e texto separados.
    private static Map<String, Object> paraMapa(NotificacaoLinha l) {
        String descricao = l.getDescricao();
        String titulo = descricao;
        String detalhe = "";
        int i = descricao.indexOf(": ");
        if (i > 0) {
            titulo = descricao.substring(0, i);
            detalhe = descricao.substring(i + 2);
        }

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("idNotificacao", l.getIdNotificacao());
        m.put("tipo", l.getTipo());                       // "ALERTA" | "EMERGENCIA"
        m.put("emergencia", "EMERGENCIA".equals(l.getTipo()));
        m.put("titulo", titulo);
        m.put("descricao", detalhe);
        m.put("dataHora", l.getDataHora());
        m.put("lida", "Lida".equals(l.getStatus()));
        m.put("idDependente", l.getIdDependente());
        m.put("nomeDependente", l.getNomeDependente());
        m.put("idTipoMedicao", l.getIdTipoMedicao());
        m.put("valor", l.getValor());
        m.put("valorSecundario", l.getValorSecundario());
        return m;
    }
}