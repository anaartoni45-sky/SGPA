# SGPA — Gestão de Projetos e Atividades

Sistema web criado para substituir o controle de projetos feito em Excel, centralizando cadastro, acompanhamento, aprovação e alertas em um único painel.

> Projeto desenvolvido com auxílio de IA (vibe coding com Claude), com direção, testes e validação feitos por mim. O foco do projeto foi transformar uma necessidade real de controle em um sistema funcional, aprendendo sobre modelagem de dados, fluxos de aprovação, permissões e experiência do usuário.

## O que o sistema faz

- Cadastro de projetos por setor, com responsável, prazo, prioridade e lista de material importada de planilha
- Acompanhamento do andamento de cada peça/material
- Fluxo de conclusão e aprovação pelo administrador
- Stand by e cancelamento automático de projetos parados há 1 ano
- Filas de Usinagem e Ferramentaria
- Painel inicial com gráficos por setor e por responsável
- Destaque visual para projetos atrasados
- Avisos internos e por e-mail: entrega próxima, atraso, projeto sem data e resultado da aprovação
- Login com perfis de acesso: Geral (admin), Projetos e Atividades
- Busca rápida com Ctrl+K
- Tema claro/escuro e layout responsivo para celular e tablet

## Status

- Módulo de Projetos: pronto
- Módulo de Atividades: em desenvolvimento
- Demonstração atual roda no navegador
- Versão final planejada com Supabase

## Testes realizados

- Simulação de uso com 20 pessoas por 30 dias
- Uso estimado de apenas 8% do plano gratuito do Supabase
- Nenhuma alteração perdida nos testes
- Testes extras em andamento: queda de internet, permissões e recuperação de backup

## Skills demonstradas

- Engenharia de prompt e desenvolvimento assistido por IA
- Levantamento e organização de requisitos
- Modelagem de banco de dados
- Regras de negócio e fluxo de aprovação
- Controle de acesso por perfis
- Testes funcionais e simulação de carga
- UX/UI e design responsivo
- Integração planejada com Supabase

## Aprendizados

Este projeto me ensinou a transformar uma planilha de controle em um sistema com regras claras, permissões, alertas e acompanhamento visual. Também aprendi a validar o sistema com testes antes de colocar em uso real.
