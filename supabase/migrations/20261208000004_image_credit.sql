-- Crédito/origem da imagem da receita (ex.: "Imagem ilustrativa gerada por IA" ou "Foto: Fulano / Unsplash").
-- Exibido abaixo da imagem para não apresentar ilustração como foto real do prato.
alter table public.recipes add column if not exists image_credit text;
