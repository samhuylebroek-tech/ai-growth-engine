import unittest

from commercial_journeys import safe_staging_base


class StagingBaseUrlTest(unittest.TestCase):
    def test_accepts_exact_sandbox_staging_app(self):
        self.assertTrue(safe_staging_base("http://127.0.0.1:8091"))
        self.assertTrue(safe_staging_base("http://127.0.0.1:8091/"))

    def test_accepts_external_https_staging(self):
        self.assertTrue(safe_staging_base("https://staging.example.com"))

    def test_rejects_production_preview_and_platform_hosts(self):
        for base in (
            "https://upnova.be",
            "https://www.upnova.be",
            "https://project.lovable.app",
            "https://localhost:8080",
        ):
            with self.subTest(base=base):
                self.assertFalse(safe_staging_base(base))

    def test_rejects_other_local_ports_and_ambiguous_urls(self):
        for base in (
            "http://127.0.0.1:8080",
            "http://localhost:8091",
            "http://127.0.0.1:8091.evil.example",
            "http://127.0.0.1:8091/path",
            "http://user:password@127.0.0.1:8091",
            "https://staging.example.com/path",
            "https://upnova.be.evil.example",
        ):
            with self.subTest(base=base):
                self.assertFalse(safe_staging_base(base))


if __name__ == "__main__":
    unittest.main()
