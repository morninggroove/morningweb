-- Launch values for the public links and the contact address shown on the site.
-- Only fills them while still empty; editors change them in Admin → Settings.
update public.site_settings
   set value = '{"instagram": "https://www.instagram.com/morning__groove/", "youtube": "https://www.youtube.com/@MorningGroove-br", "soundcloud": ""}'
 where key = 'social' and value = '{"instagram": "", "youtube": "", "soundcloud": ""}'::jsonb;

update public.site_settings
   set value = '{"email": "infomorninggroove@gmail.com"}'
 where key = 'contact' and value = '{"email": ""}'::jsonb;
